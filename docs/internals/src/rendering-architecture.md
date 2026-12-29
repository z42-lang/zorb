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
| `src/core/zorb.core` (`Zorb.Core`) | `ISubscription`、`IReadOnlySignal<T>`、`ISignal<T>` | `CallbackSubscription`、`SubscriptionBag`、`Signal<T>`、`Computed<T>` | 零 UI、零 `RenderConfig`、零 `AppConfig`、零平台宿主依赖 |
| `src/ui/zorb.ui` (`Zorb.UI`) | `IBuildContext`、`IComponent`、`IUiDiffer` | `UiNode`、`UiStyle`、`VectorGraphic`、`UiEvent`、`UiPatch`、`DefaultUiDiffer` | 仅依赖 `zorb.core`；零渲染配置、零 HTML、零后端依赖 |
| `src/render/zorb.render` (`Zorb.Render`) | `IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext` | `RenderConfig`、`RendererRegistry`、`UiHost`、`FlowLayoutEngine`、`DefaultSceneBuilder`、`GraphicsRenderBackend`、`HeadlessRenderBackend` | 零 `zorb.app` 依赖；不感知具体 HTML / DOM / Canvas / Skia |
| `src/render/zorb.render.html` (`Zorb.Render.Html`) | `IHtmlRenderer`、`IHtmlDocument`、`IStaticSiteExporter` | `HtmlRenderBackend`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`StaticSiteExporter` | 零 `zorb.app` / DOM / Canvas 依赖 |
| `src/render/zorb.render.dom` (`Zorb.Render.Dom`) | `IDomBridge` | `DomRenderBackend`、`InMemoryDomBridge` | 零 `zorb.app` 依赖 |
| `src/render/zorb.render.canvas` (`Zorb.Render.Canvas`) | `ICanvas2DBridge` | `CanvasGraphicsContext`、`CanvasRenderBackend`、`InMemoryCanvas2DBridge` | 零 `zorb.app` 依赖 |
| `src/app/zorb.app` (`Zorb.App`) | `IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>` | `AppConfig`、`ZorbApp`、`AppBuilder`、`DefaultRouter<T>`、`WorkerHost` | 仅依赖 `zorb.core`；零 UI、零渲染、零 HTML |
| `src/app/zorb.app.server` (`Zorb.App.Server`) | `IHttpServerBridge`、`ServerRequest`、`ServerResponse` | `ServerApp`、`ServerAppBuilder`、`InMemoryHttpServerBridge` | 仅依赖 `zorb.core` / `zorb.rpc` / `zorb.app`；纯后端零 UI / 零 HTML |
| `src/app/zorb.app.web` (`Zorb.App.Web`) | `WebApp`、`WebAppBuilder`、`SiteApp` | 组装 `zorb.app` + `dom` / `canvas` / `html` 后端，支持运行期切换 | 不把 Web 类型泄漏到下层包 |
| `src/app/zorb.app.native` (`Zorb.App.Native`) | `INativeWindowBridge`、`INativeLifecycleBridge`、`INativeGraphicsBridge` | `NativeApp`、`DesktopApp`、`MobileApp` | 覆盖 Desktop 与 Mobile，零 Web / 零 HTML 依赖 |
| `src/platforms/` | 原生宿主桥接占位（`web/`、`desktop/`、`mobile/`、`server/`） | 后续填充 JS/WASM、Rust/C ABI、Swift/Kotlin、`z42.net` 真实桥接 | 与托管包物理隔离 |

## 3. 动态配置与热切换机制

`RenderConfig` 决定运行期激活哪一个渲染后端：

1. **精确指定**：`PreferredBackend` 非空（如 `"dom"`、`"canvas"`、`"html"`）时，按 `Id` 精确匹配并检查 `IsAvailable()`。
2. **按模式匹配**：`Mode != RenderMode.Auto`（如 `RenderMode.Dom`、`RenderMode.Graphics`、`RenderMode.Ssr`、`RenderMode.Headless`）时，在匹配且可用的后端中选 `Priority` 最高者。
3. **自动选择**：`RenderMode.Auto` 时，在所有可用后端中按 `Priority` 降序选择。

因为组件状态完全保存在 `Signal<T>` 中、`UiHost` 持有与渲染器无关的组件树，调用 `UiHost.SwitchBackend(newConfig)`（或 `WebApp.SwitchRenderer(newConfig)` / `NativeApp.SwitchRenderer(newConfig)`）可以在不丢失任何应用状态的前提下，动态销毁旧后端并向新后端重放 `Mount` 补丁（例如 Web 端在 DOM 渲染与 Canvas 图形渲染之间动态切换）。

## 4. 图形 API 统一管线

为了避免 Web（Canvas2D/WebGPU）、Desktop（Skia/WGPU）、Mobile（Metal/Vulkan）重复实现布局与控件绘制逻辑，`zorb.render` 提供通用的 `GraphicsRenderBackend`：

- 维护保留树（retained `UiNode`）
- 委托 `ILayoutEngine` 执行平台无关的布局计算（输出各节点 `LayoutBox`）
- 委托 `ISceneBuilder` 生成与平台无关的 `DrawCommand` 列表（`FillRect`、`StrokeRect`、`DrawText`、`PushClip`、`PopClip` 等）
- 提交给注入的 `IGraphicsContext` 执行

各平台只需实现轻量的 `IGraphicsContext` 即可获得完整的图形 API UI 渲染能力。
