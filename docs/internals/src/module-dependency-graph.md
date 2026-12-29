# zorb 模块依赖图与接口契约总览

本文档是 `zorb` 13 包分层架构的权威依赖图（与根 [z42.workspace.toml](../../../z42.workspace.toml) 的 `[workspace.build.graph]` 严格同步）及各模块核心接口清单。

## 1. 模块依赖 DAG 图

```mermaid
flowchart TD
    subgraph L5["CLI & Templates (src/cli/)"]
        CLI["zorb.cli (exe)"]
        TPL["zorb.templates (lib)"]
    end

    subgraph L4["App Layer (src/app/) — 应用内核与各应用类型组装"]
        APP["zorb.app\nIApp / IAppBuilder / IConfiguration / DI\nIRouter / IHostedService / IAppMiddleware / IStorageProvider"]
        SRV["zorb.app.server\nServerApp / IHttpServerBridge / IHttpRouter / IRpcEndpoint\n(零 UI / 零 Window / 零 Render / 零 HTML)"]
        WEB["zorb.app.web\nWebApp / SiteApp / IBrowserHistoryBridge / IWasmInteropBridge"]
        CLIENT["zorb.app.client\nClientApp / DesktopApp / MobileApp\nIClientClipboard / FileDialog / Notification\n(零 HTML)"]
    end

    subgraph L3["Render Layer (src/render/) — 纯渲染抽象 + 两大正交引擎 (零 app/window 依赖)"]
        RND["zorb.render\nRenderConfig / IRenderBackend / IUiHost\nIFrameScheduler / IHitTester / ITextMeasurer"]
        HTML["zorb.render.html\nHtmlRenderBackend (SSR/SSG) + DomRenderBackend\nIDomBridge / IHydrationBridge / StaticSiteExporter"]
        GFX["zorb.render.graphics\nGraphicsRenderBackend / IGraphicsContext / IGraphicsSurface\nILayoutEngine / ISceneBuilder / LayoutHitTester / IFontRegistry / ITextureAtlas\n(Canvas2D / WebGPU / Skia / WGPU / Metal / Vulkan)"]
    end

    subgraph L2["UI & Window Layer (src/ui/, src/window/) — 正交基础抽象"]
        UI["zorb.ui\nUiNode / UiStyle / VectorGraphic\nIComponent / IBuildContext / IUiDiffer / ITheme / IValidator"]
        WIN["zorb.window\nIWindow / IWindowManager / IEventLoop\nWindowMessage / PointerInput / KeyInput / WheelInput"]
    end

    subgraph L1["Core Layer (src/core/) — 语言级原语与 RPC 契约"]
        CORE["zorb.core\nISignal / Computed / ISubscription\nIEventBus / IClock / IScheduler / ILogger"]
        RPC["zorb.rpc\nIRpcService / IRpcCodec / IRpcTransport\nIRpcDispatcher / RpcRequest / RpcResponse"]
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

    SRV --> APP
    SRV --> RPC

    WEB --> APP
    WEB --> RPC
    WEB --> WIN
    WEB --> HTML
    WEB --> GFX

    CLIENT --> APP
    CLIENT --> RPC
    CLIENT --> WIN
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

## 2. 显式依赖矩阵与边界红线

| 层级 | 包名 | 命名空间 | 直接依赖 | 严禁依赖（CI 审计红线） |
|---|---|---|---|---|
| `core` | `zorb.core` | `Zorb.Core` | *(无)* | 任何 UI / Window / Render / App / Platform |
| `core` | `zorb.rpc` | `Zorb.Rpc` | `zorb.core` | 任何 UI / Window / Render / App |
| `ui` | `zorb.ui` | `Zorb.UI` | `zorb.core` | `zorb.window` / `zorb.render*` / `zorb.app*` / HTML |
| `window` | `zorb.window` | `Zorb.Window` | `zorb.core` | `zorb.ui` / `zorb.render*` / `zorb.app*` / HTML |
| `render` | `zorb.render` | `Zorb.Render` | `zorb.core`, `zorb.ui` | `zorb.window` / `zorb.app*` / HTML / 具体图形 API |
| `render` | `zorb.render.html` | `Zorb.Render.Html` | `zorb.core`, `zorb.ui`, `zorb.render` | `zorb.window` / `zorb.app*` / `zorb.render.graphics` |
| `render` | `zorb.render.graphics` | `Zorb.Render.Graphics` | `zorb.core`, `zorb.ui`, `zorb.render` | `zorb.window` / `zorb.app*` / `zorb.render.html` |
| `app` | `zorb.app` | `Zorb.App` | `zorb.core` | `zorb.ui` / `zorb.window` / `zorb.render*` |
| `app` | `zorb.app.server` | `Zorb.App.Server` | `zorb.core`, `zorb.rpc`, `zorb.app` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.app.web` / `zorb.app.client` |
| `app` | `zorb.app.web` | `Zorb.App.Web` | `zorb.core`, `zorb.rpc`, `zorb.app`, `zorb.ui`, `zorb.window`, `zorb.render`, `zorb.render.html`, `zorb.render.graphics` | `zorb.app.server` / `zorb.app.client` |
| `app` | `zorb.app.client` | `Zorb.App.Client` | `zorb.core`, `zorb.rpc`, `zorb.app`, `zorb.ui`, `zorb.window`, `zorb.render`, `zorb.render.graphics` | `zorb.render.html` / `zorb.app.web` / `zorb.app.server` |
| `cli` | `zorb.templates` | `Zorb.Templates` | `zorb.core` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.app*` |
| `cli` | `zorb.cli` | `Zorb.Cli` | `zorb.core`, `zorb.templates` | `zorb.ui` / `zorb.window` / `zorb.render*` / `zorb.app*` |

## 3. 各模块核心接口目录（面向接口设计）

| 模块 | 核心公开接口 | 职责 |
|---|---|---|
| `zorb.core` | `ISubscription`, `IReadOnlySignal<T>`, `ISignal<T>`, `IEventBus`, `IClock`, `IScheduler`, `ILogger` | 响应式状态、事件总线、时钟、任务调度、结构化日志 |
| `zorb.rpc` | `IRpcService`, `IRpcCodec`, `IRpcTransport`, `IRpcDispatcher` | 强类型 RPC 契约、编解码、传输抽象与服务端派发器 |
| `zorb.ui` | `IComponent`, `IBuildContext`, `IUiDiffer`, `ITheme`, `IValidator<T>` | 声明式组件、构建上下文、增量 Diff、主题令牌、表单校验 |
| `zorb.window` | `IWindow`, `IWindowManager`, `IEventLoop`（配合 `WindowMessage`, `PointerInput`, `KeyInput`, `WheelInput`） | 跨平台窗口抽象（多窗/单窗/浏览器视口）、消息队列与事件循环 |
| `zorb.render` | `IRenderBackend`, `ITextRenderer`, `IRendererResolver`, `IRendererRegistry`, `IUiHost`, `IFrameScheduler`, `IHitTester`, `ITextMeasurer` | 渲染后端协议、动态注册与热切换、帧调度、命中测试、文本度量 |
| `zorb.render.html` | `IHtmlRenderer`, `IDomBridge`, `IHydrationBridge`, `IHtmlDocument`, `IStaticSiteExporter` | HTML SSR/SSG、实时 DOM 增量挂载、水合桥接、多页静态站导出 |
| `zorb.render.graphics` | `IGraphicsContext`, `IGraphicsSurface`, `ILayoutEngine`, `ISceneBuilder`, `IFontRegistry`, `ITextureAtlas` | 统一 GPU/2D 渲染表面与上下文（Canvas2D/WebGPU/Skia/WGPU/Metal/Vulkan）、布局与场景管线、命中测试、字体与纹理资源 |
| `zorb.app` | `IApp`, `IAppBuilder`, `IAppFeature`, `IPlatformAdapter`, `IConfiguration`, `IServiceResolver`, `IServiceRegistry`, `IRouter<T>`, `IHostedService`, `IAppMiddleware<TContext>`, `IStorageProvider` | 跨平台应用生命周期、分层配置、DI 容器、泛型路由、托管后台服务、中间件管线、键值存储 |
| `zorb.app.server` | `IHttpServerBridge`, `IHttpRouter`, `IRpcEndpoint` | HTTP 监听传输桥、方法+路径路由与中间件、RPC 端点挂载 |
| `zorb.app.web` | `IBrowserHistoryBridge`, `IWasmInteropBridge` | 浏览器 History SPA 路由桥、`@z42/wasm` 宿主消息互操作桥 |
| `zorb.app.client` | `IClientClipboardBridge`, `IClientFileDialogBridge`, `IClientNotificationBridge`（窗口与消息由 `zorb.window` 统一提供） | 桌面/移动系统能力桥（剪贴板、文件对话框、系统通知） |
| `zorb.templates` | `ITemplateProvider`, `ITemplateRegistry`, `IProjectScaffolder` | .NET 风格多模板脚手架生成引擎 |
