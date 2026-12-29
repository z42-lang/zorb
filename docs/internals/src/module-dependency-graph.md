# zorb 模块依赖图与接口契约总览

本文档是 `zorb` 14 包分层架构的权威依赖图（与根 [z42.workspace.toml](../../../z42.workspace.toml) 的 `[workspace.build.graph]` 严格同步）及各模块核心接口清单。

## 1. 模块依赖 DAG 图

```mermaid
flowchart TD
    subgraph L6["CLI & Templates (src/cli/)"]
        CLI["zorb.cli (exe)"]
        TPL["zorb.templates (lib)"]
    end

    subgraph L5["App Layer (src/app/) — 应用内核与各应用类型组装"]
        APP["zorb.app\nIApp(状态机) / IAppBuilder / IConfiguration / DI\nIRouter / IHostedService / IAppMiddleware / IStorageProvider"]
        SRV["zorb.app.server\nServerApp / EndpointRouter(:param+RouteGroup) / Exception+Cors+Logging\nRpcEndpoint / HealthEndpoint (零 UI/Window/Render/Runtime/HTML)"]
        WEB["zorb.app.web\nWebApp / SiteApp / IBrowserHistoryBridge / IWasmInteropBridge"]
        CLIENT["zorb.app.client\nClientApp / DesktopApp / MobileApp / OS Bridges\n(零 HTML)"]
    end

    subgraph L4["Runtime Layer (src/runtime/) — 独立响应式 UI 运行时"]
        RT["zorb.runtime\nUiHost / BatchScheduler / ComponentRuntime\nReconciler / EventDispatcher / FocusManager / IErrorBoundary"]
    end

    subgraph L3["Render Layer (src/render/) — 纯渲染器契约 + 两大零运行时引擎"]
        RND["zorb.render\nRenderConfig / IRendererDescriptor / IRenderBackend\nIRendererRegistry / IFrameScheduler / IHitTester / ITextMeasurer"]
        HTML["zorb.render.html\nHtmlRenderBackend (SSR/SSG) + DomRenderBackend (含 RemoveAttribute)\nIDomBridge / IHydrationBridge / StaticSiteExporter"]
        GFX["zorb.render.graphics\ncontext/ layout/ scene/ resources/ GraphicsRenderBackend\nIGraphicsContextFactory / IGraphicsSurface / LayoutHitTester"]
    end

    subgraph L2["UI, Window & RPC Layer (src/ui/, src/window/, src/rpc/) — 正交基础抽象"]
        UI["zorb.ui\nUiNode / UiStyle / VectorGraphic / DefaultUiDiffer(Keyed+RemovedProps)\nIComponent / IStatefulComponent / IBuildContext / ITheme / IValidator"]
        WIN["zorb.window\nIWindow / IWindowManager / IEventLoop\nWindowMessage / PointerInput / KeyInput / WheelInput"]
        RPC["zorb.rpc (src/rpc/)\ncontracts(RpcError/RpcContext/Middleware) / codec / client(RpcClient+HttpRpcTransport) / server(RpcDispatcher)"]
    end

    subgraph L1["Core Layer (src/core/) — 语言级原语"]
        CORE["zorb.core\nISignal / Computed / ISubscription\nIEventBus / IClock / IScheduler / ILogger"]
    end

    subgraph PLAT["Native Host Bridges (src/platforms/) — 原生桥接实现占位 (独立于托管 DAG)"]
        PW["platforms/web/\nJS & WASM Bridge"]
        PD["platforms/desktop/\nRust/C ABI + Skia/WGPU"]
        PM["platforms/mobile/\nSwift/Kotlin + Metal/Vulkan"]
        PS["platforms/server/\nz42.net TCP/HTTP/TLS"]
    end

    CLI --> TPL
    CLI --> CORE
    TPL --> CORE

    RPC --> CORE
    UI --> CORE
    WIN --> CORE
    APP --> CORE

    RND --> CORE
    RND --> UI
    HTML --> RND
    GFX --> RND

    RT --> CORE
    RT --> UI
    RT --> RND

    SRV --> APP
    SRV --> RPC

    WEB --> APP
    WEB --> WIN
    WEB --> RT
    WEB --> HTML
    WEB --> GFX

    CLIENT --> APP
    CLIENT --> WIN
    CLIENT --> RT
    CLIENT --> GFX

    PW -.实现桥接接口.-> WIN
    PW -.实现桥接接口.-> HTML
    PW -.实现桥接接口.-> GFX
    PW -.实现桥接接口.-> WEB
    PD -.实现桥接接口.-> WIN
    PD -.实现桥接接口.-> GFX
    PD -.实现桥接接口.-> CLIENT
    PM -.实现桥接接口.-> WIN
    PM -.实现桥接接口.-> GFX
    PM -.实现桥接接口.-> CLIENT
    PS -.实现桥接接口.-> SRV
```

## 2. 显式依赖矩阵与边界红线（含传递依赖）

| 层级 | 包名 | 命名空间 | 直接依赖 | 严禁依赖（含传递依赖红线） |
|---|---|---|---|---|
| `core` | `zorb.core` | `Zorb.Core` | *(无)* | 任何 UI / Window / Render / Runtime / App |
| `rpc` | `zorb.rpc` | `Zorb.Rpc` | `zorb.core` | 任何 UI / Window / Render / Runtime / App |
| `ui` | `zorb.ui` | `Zorb.UI` | `zorb.core` | `zorb.window` / `zorb.render*` / `zorb.runtime` / `zorb.app*` |
| `window` | `zorb.window` | `Zorb.Window` | `zorb.core` | `zorb.ui` / `zorb.render*` / `zorb.runtime` / `zorb.app*` |
| `render` | `zorb.render` | `Zorb.Render` | `zorb.core`, `zorb.ui` | `zorb.runtime` / `zorb.window` / `zorb.app*` |
| `render` | `zorb.render.html` | `Zorb.Render.Html` | `zorb.core`, `zorb.ui`, `zorb.render` | `zorb.runtime` / `zorb.window` / `zorb.app*` / `zorb.render.graphics` |
| `render` | `zorb.render.graphics` | `Zorb.Render.Graphics` | `zorb.core`, `zorb.ui`, `zorb.render` | `zorb.runtime` / `zorb.window` / `zorb.app*` / `zorb.render.html` |
| `runtime` | `zorb.runtime` | `Zorb.Runtime` | `zorb.core`, `zorb.ui`, `zorb.render` | `zorb.app*` / `zorb.window` / 具体渲染实现 |
| `app` | `zorb.app` | `Zorb.App` | `zorb.core` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.runtime` |
| `app` | `zorb.app.server` | `Zorb.App.Server` | `zorb.core`, `zorb.rpc`, `zorb.app` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.runtime` |
| `app` | `zorb.app.web` | `Zorb.App.Web` | `zorb.core`, `zorb.app`, `zorb.ui`, `zorb.window`, `zorb.render`, `zorb.render.html`, `zorb.render.graphics`, `zorb.runtime` | `zorb.app.server` / `zorb.app.client` / `zorb.rpc` |
| `app` | `zorb.app.client` | `Zorb.App.Client` | `zorb.core`, `zorb.app`, `zorb.ui`, `zorb.window`, `zorb.render`, `zorb.render.graphics`, `zorb.runtime` | `zorb.render.html` / `zorb.app.web` / `zorb.app.server` / `zorb.rpc` |
| `cli` | `zorb.templates` | `Zorb.Templates` | `zorb.core` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.runtime` / `zorb.app*` |
| `cli` | `zorb.cli` | `Zorb.Cli` | `zorb.core`, `zorb.templates` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.runtime` / `zorb.app*` |
