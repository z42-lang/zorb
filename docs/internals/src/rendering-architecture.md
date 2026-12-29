# 数据与渲染分离架构（UI 组件与可插拔渲染层）

本文定义 `zorb` 的核心抽象层设计：**应用状态与 UI 描述（数据）彻底独立于具体渲染后端（DOM / 图形 API / 原生控件 / SSR）**，并且渲染后端支持在运行时按配置动态选择与热切换。

## 1. 核心分层

```text
┌───────────────────────────────────────────────────────────────────┐
│  应用层（用户代码）                                                │
│  Signal<T> / Computed<T>（纯数据）  +  IComponent（纯声明式视图）   │
└───────────────────────────────┬───────────────────────────────────┘
                                │ Build() → UiNode（平台无关数据树）
                                ▼
┌───────────────────────────────────────────────────────────────────┐
│  UiHost + UiDiffer（zorb.render + zorb.ui）                       │
│  协调组件重建、事件派发、计算最小变更集 List<UiPatch>                │
└───────────────────────────────┬───────────────────────────────────┘
                                │ RendererRegistry.Resolve(RenderConfig)
          ┌─────────────────────┼─────────────────────┐
          ▼                     ▼                     ▼
┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
│  结构化后端        │ │  图形 API 后端     │ │  无头 / SSR 后端   │
│  (DOM / Native)   │ │  (Canvas/WebGPU/  │ │  (HTML / Test)    │
│                   │ │   Skia/WGPU)      │ │                   │
│  直接消费 UiPatch  │ │  UiNode → Layout  │ │  消费 UiNode /    │
│  增量更新宿主节点   │ │  → DrawCommand[]  │ │  UiPatch 用于 SSR  │
│                   │ │  → IGraphicsCtx   │ │  与确定性单测      │
└───────────────────┘ └───────────────────┘ └───────────────────┘
```

## 2. 面向接口的子组件边界

每个子组件只通过接口协作，对调用方隐藏具体实现细节，可独立替换与单测：

| 层 / 包 | 公开接口（契约） | 默认实现（可替换） | 禁止事项 |
|---|---|---|---|
| `src/core/zorb.core` (`Zorb.Core`) | `ISubscription`、`IReadOnlySignal<T>`、`ISignal<T>` | `CallbackSubscription`、`SubscriptionBag`、`Signal<T>`、`Computed<T>` | 不感知 UI 节点、DOM、图形 API 或网络协议 |
| `src/app/zorb.app` (`Zorb.App`) | `IPlatformAdapter`、`IApp`、`IAppBuilder`、`IAppFeature`、`IRouter<T>` | `ZorbApp`、`AppBuilder`、`DefaultRouter<T>` | 只依赖 `zorb.core`；不包含 UI、Render、HTML 或具体平台原生桥 |
| `src/ui/zorb.ui` (`Zorb.UI`) | `IBuildContext`、`IComponent`、`IUiDiffer` | `UiNode`、`UiStyle`、`VectorGraphic`、`UiEvent`、`UiPatch`、`DefaultUiDiffer` | 零渲染实现依赖；不感知任何 HTML、渲染后端、布局或图形 API |
| `src/render/zorb.render` (`Zorb.Render`) | `IRenderBackend`、`IRenderPlatform`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`IUiAppFeature`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext` | `RendererRegistry`、`UiHost`、`UiAppFeature`、`FlowLayoutEngine`、`DefaultSceneBuilder`、`GraphicsRenderBackend`、`HeadlessRenderBackend` | 不直接依赖 HTML、浏览器 DOM、Canvas、Skia、UIKit 或 Android View |
| `src/render/zorb.html` (`Zorb.Html`) | `IHtmlRenderer`、`IHtmlDocument`、`IStaticSiteExporter`、`HtmlHost` | `HtmlSsrRenderBackend`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`StaticSiteExporter`、`StaticHtmlPlatform` | 独立 HTML 媒介包；不依赖浏览器 DOM/Canvas 或 Server |
| `src/platforms/web/zorb.web` (`Zorb.Web`) | `IDomBridge`、`ICanvas2DBridge`、`WebPlatformAdapter`、`WebHost` | `WebDomBackend`、`WebCanvasGraphicsContext`、`InMemoryDomBridge`、`InMemoryCanvas2DBridge` | 复用 `zorb.html`，不把浏览器类型泄漏回上层包 |
| `src/platforms/server/zorb.server` (`Zorb.Server`) | `IHttpServerBridge`、`ServerPlatformAdapter`、`ServerHost` | `InMemoryHttpServerBridge`（以及 `native/` 下的真实网络传输实现） | 仅依赖 `zorb.core` / `zorb.app` / `zorb.rpc`，纯后端零 UI / 零 HTML |
| `src/platforms/desktop` / `mobile` | `IWindowNativeBridge`、`IDesktopGraphicsBridge`、`IMobileLifecycleBridge`、`IMobileSurfaceBridge` | 实现 `IRenderPlatform` 与原生桥接并注册到 `IRendererRegistry` | 彼此物理隔离，互不依赖 |

## 3. 动态配置与热切换机制

`RenderConfig` 决定运行期激活哪一个渲染后端：

1. **精确指定**：`PreferredBackend` 非空（如 `"web-dom"`、`"web-canvas"`）时，按 `Id` 精确匹配并检查 `IsAvailable()`。
2. **按模式匹配**：`Mode != RenderMode.Auto`（如 `RenderMode.Dom`、`RenderMode.Graphics`、`RenderMode.Ssr`、`RenderMode.Headless`）时，在匹配且可用的后端中选 `Priority` 最高者。
3. **自动选择**：`RenderMode.Auto` 时，在所有可用后端中按 `Priority` 降序选择。

因为组件状态完全保存在 `Signal<T>` 中、`UiHost` 持有与渲染器无关的组件树，调用 `UiHost.SwitchBackend(newConfig)`（或 `IApp.SwitchRenderer(newConfig)`）可以在不丢失任何应用状态的前提下，动态销毁旧后端并向新后端重放 `Mount` 补丁（例如 Web 端在 DOM 渲染与 Canvas 图形渲染之间动态切换）。

## 4. 图形 API 统一管线

为了避免 Web（Canvas2D/WebGPU）、Desktop（Skia/WGPU）、Mobile（Metal/Vulkan）重复实现布局与控件绘制逻辑，`zorb.render` 提供通用的 `GraphicsRenderBackend`：

- 维护保留树（retained `UiNode`）
- 委托 `ILayoutEngine` 执行平台无关的布局计算（输出各节点 `LayoutBox`）
- 委托 `ISceneBuilder` 生成与平台无关的 `DrawCommand` 列表（`FillRect`、`StrokeRect`、`DrawText`、`PushClip`、`PopClip` 等）
- 提交给注入的 `IGraphicsContext` 执行

各平台只需实现轻量的 `IGraphicsContext` 即可获得完整的图形 API UI 渲染能力。
