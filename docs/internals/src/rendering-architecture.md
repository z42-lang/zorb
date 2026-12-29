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
│  UiHost + BatchScheduler + Reconciler（zorb.runtime + zorb.ui）   │
│  自动合帧调度、组件生命周期/异常边界、事件派发、计算 List<UiPatch>   │
└───────────────────────────────┬───────────────────────────────────┘
                                │ RendererRegistry.Resolve(RenderConfig)（延迟实例化）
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
| `src/core/zorb.core` (`Zorb.Core`) | `ISubscription`、`IReadOnlySignal<T>`、`ISignal<T>`、`IClock`、`IScheduler`、`ILogger`、`IEventBus` | `CallbackSubscription`、`SubscriptionBag`、`Signal<T>`、`Computed<T>` | 零 UI、零 `RenderConfig`、零 `AppConfig`、零平台宿主依赖 |
| `src/ui/zorb.ui` (`Zorb.UI`) | `IBuildContext`、`IComponent`、`IStatefulComponent`、`IUiDiffer`、`ITheme`、`IValidator<T>` | `UiNode`、`UiStyle`、`VectorGraphic`、`UiEvent`、`UiPatch`（含 `RemovedProps`/`MoveChild`/`UpdateVector`）、`DefaultUiDiffer` | 仅依赖 `zorb.core`；零渲染配置、零 HTML、零后端依赖 |
| `src/render/zorb.render` (`Zorb.Render`) | `IRenderBackend`、`IRendererDescriptor`、`ITextRenderer`、`IRendererRegistry`、`IFrameScheduler`、`IHitTester`、`ITextMeasurer` | `RenderConfig`、`RendererDescriptor`、`RendererRegistry`（延迟实例化）、`HeadlessRenderBackend` | 零 `zorb.runtime` / `zorb.app` / `zorb.window` 依赖；纯抽象 |
| `src/render/zorb.render.html` (`Zorb.Render.Html`) | `IHtmlRenderer`、`IDomBridge`（含 `RemoveAttribute`/`MoveElement`）、`IHtmlDocument`、`IStaticSiteExporter`、`IHydrationBridge` | `HtmlRenderBackend`、`DomRenderBackend`、`InMemoryDomBridge`、`HtmlDocument`、`MetaTag`、`StaticSiteExporter` | 零 `zorb.runtime` / `zorb.app` 依赖；纯 SSG 无需启动 Runtime |
| `src/render/zorb.render.graphics` (`Zorb.Render.Graphics`) | `IGraphicsContext`、`IGraphicsContextFactory`、`IGraphicsSurface`、`ILayoutEngine`、`ISceneBuilder` | `context/`、`layout/`、`scene/`、`resources/` 与 `GraphicsRenderBackend`（同时实现 `IHitTester`） | 零 `zorb.runtime` / `zorb.app` / HTML 依赖；全平台共用同一管线 |
| `src/runtime/zorb.runtime` (`Zorb.Runtime`) | `IUiHost`、`IBatchScheduler`、`IComponentRuntime`、`IErrorBoundary`、`IReconciler`、`IEventDispatcher`、`IFocusManager` | `UiHost`、`FrameBatchScheduler`、`ComponentRuntime`、`Reconciler`、`EventDispatcher`、`FocusManager` | 仅依赖 `zorb.core`、`zorb.ui`、`zorb.render`；零 `zorb.app` / `zorb.window` 依赖 |
| `src/app/zorb.app` (`Zorb.App`) | `IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>`、`IHostedService` | `AppState`（严格状态机）、`AppConfig`、`ZorbApp`、`AppBuilder`、`DefaultRouter<T>`、`WorkerHost` | 仅依赖 `zorb.core`；零 UI、零渲染、零 HTML |
| `src/app/zorb.app.server` (`Zorb.App.Server`) | `IHttpServerBridge`、`IHttpRouter`、`HttpContext` | `ServerApp`、`ServerAppBuilder`、`InMemoryHttpServerBridge`、`RpcEndpoint` | 仅依赖 `zorb.core` / `zorb.rpc` / `zorb.app`；纯后端零 UI / 零 HTML |
| `src/app/zorb.app.web` (`Zorb.App.Web`) | `WebApp`、`WebAppBuilder`、`SiteApp` | 组装 `zorb.app` + `zorb.window` + `zorb.runtime` + `zorb.render.html` + `zorb.render.graphics` | 不把 Web 类型泄漏到下层包；不预留未使用的 `zorb.rpc` |
| `src/app/zorb.app.client` (`Zorb.App.Client`) | `IClientWindowBridge`、`IClientLifecycleBridge` | `ClientApp`、`DesktopApp`、`MobileApp`（组装 `zorb.app` + `zorb.window` + `zorb.runtime` + `zorb.render.graphics`） | 覆盖 Desktop 与 Mobile，零 HTML 依赖；不预留未使用的 `zorb.rpc` |
| `src/platforms/` | 原生宿主桥接占位（`web/`、`desktop/`、`mobile/`、`server/`） | 后续填充 JS/WASM、Rust/C ABI、Swift/Kotlin、`z42.net` 真实桥接 | 与托管包物理隔离 |

## 3. 动态配置与热切换机制

`RenderConfig` 决定运行期激活哪一个渲染后端：

1. **精确指定**：`PreferredBackend` 非空（如 `"dom"`、`"graphics"`、`"html"`）时，按 `Id` 精确匹配并检查 `IsAvailable()`。
2. **按模式匹配**：`Mode != RenderMode.Auto`（如 `RenderMode.Dom`、`RenderMode.Graphics`、`RenderMode.Ssr`、`RenderMode.Headless`）时，在匹配且可用的后端中选 `Priority` 最高者。
3. **自动选择**：`RenderMode.Auto` 时，在所有可用后端中按 `Priority` 降序选择。

因为组件状态完全保存在 `Signal<T>` 中、`UiHost` 持有与渲染器无关的组件树，调用 `UiHost.SwitchBackend(newConfig)`（或 `WebApp.SwitchRenderer(newConfig)` / `ClientApp.SwitchRenderer(newConfig)`）可以在不丢失任何应用状态的前提下，动态销毁旧后端并向新后端重放 `Mount` 补丁（例如 Web 端在 DOM 渲染与 GPU/Canvas 图形渲染之间动态切换）。

## 4. 统一 GPU / 图形 API 管线（`zorb.render.graphics`）

为了避免 Web（Canvas2D/WebGPU）、Desktop（Skia/WGPU）、Mobile（Metal/Vulkan）重复实现布局与控件绘制逻辑，`zorb.render.graphics` 提供全平台统一的 `GraphicsRenderBackend`：

- 维护保留树（retained `UiNode`）
- 委托 `ILayoutEngine` 执行平台无关的布局计算（输出各节点 `LayoutBox`）
- 委托 `ISceneBuilder` 生成与平台无关的 `DrawCommand` 列表（`FillRect`、`StrokeRect`、`DrawText`、`PushClip`、`PopClip` 等）
- 提交给注入的 `IGraphicsContext` 执行

各平台只需实现轻量的 `IGraphicsContext` 即可获得完整的图形 API UI 渲染能力。
