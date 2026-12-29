# zorb 框架使用体验与模块划分设计

> 本文严格按 **「开发者怎么用 → 再反推框架怎么分」** 的顺序设计：先明确创建项目、写代码、配置渲染、运行调试与发布的完整体验，再据此推导无环、最小依赖的模块划分。

---

## 1. 整体定位：`zorb` 与 `z42` SDK 的关系

| 工具 | 职责定位 | 开发者心智 |
|---|---|---|
| **`z42` SDK** | 底层语言与构建引擎：`z42 build / run / test / publish / export --rid / workload` | 编译 `.zpkg`、跑单测、管理各平台原生运行时与打包 |
| **`zorb` 框架 + CLI** | 上层全栈应用框架与开发编排：`zorb new / dev / build / test / export / publish` | 创建应用脚手架、多端/全栈联动热重载、按配置装配平台与渲染后端；**构建、测试、打包全部委派 `z42`，不另起炉灶** |

> [!TIP]
> 即使不装 `zorb` CLI，任何 `zorb` 工程本质上仍是标准 `z42.toml` / `z42.workspace.toml` 工程，可以直接用 `z42 build` / `z42 run` / `z42 test` 工作。

---

## 2. 创建项目：9 种对标 .NET 的项目模板（`zorb new`）

对标 `dotnet new` 的短名 + 正交参数设计，通过 `zorb new list` 查看全部模板、`zorb new <template> -n <name>` 创建：

| 模板短名 | 对标 .NET 模板 | 一句话定位 | 典型案例 |
|---|---|---|---|
| `site` | `blazor --interactivity None` | 静态官网 / 文档 / 博客（SSG，纯 `zorb.html`） | `z42-lang.github.io`、文档站 |
| `web` | `blazorwasm` | 浏览器交互应用（WASM SPA，DOM ↔ Canvas2D 动态可切） | `z42` Playground、图形工具 |
| `webapi` | `webapi` | HTTP / RPC 后端服务（零 UI、零 HTML） | REST / RPC API 微服务 |
| `worker` | `worker` | 无端口后台常驻服务（仅 `zorb.core` + `zorb.app`） | 定时任务、队列消费 |
| `desktop` | `wpf` / `winui` / `maui` | 单端桌面应用（macOS / Windows / Linux） | 桌面工具 |
| `mobile` | `maui` | 移动端应用（iOS / Android） | 移动客户端 |
| `app` | `maui`（Single-Project） | 跨端客户端（Web + Desktop + Mobile 共享一套 `src/`） | 多端统一客户端 |
| `fullstack` | `aspire-starter` / Blazor Fullstack | 多包全栈工作区（`shared/` + `server/` + `client/`） | SaaS、完整业务产品 |
| `uilib` | `razorclasslib`（RCL） | 可复用跨端 UI 组件库（仅 `zorb.core` + `zorb.ui`） | 公共组件库、主题库 |

### 2.1 `site`（静态官网 / 文档站）

```text
my-site/
├── z42.toml              # 依赖 zorb.core / zorb.app / zorb.ui / zorb.html
├── zorb.toml             # [site] out_dir = "docs", assets_dir = "public"
├── public/               # 原样拷贝的静态资源（logo、favicon、robots.txt）
└── src/
    ├── Main.z42          # 装配 IApp + StaticSiteExporter
    ├── Pages/Home.z42    # IComponent 声明式组件（零原始 HTML 拼接）
    └── Assets/Styles.z42
```

- 特点：**零后端运行时、零浏览器 DOM/Canvas 依赖**，编译运行即生成 `docs/index.html` 与静态资产。

### 2.2 `web`（交互式 Web 应用）

```text
my-web/
├── z42.toml              # 含 [platform.wasm]
├── zorb.toml             # [render.web] mode = "dom" | "canvas" | "auto"
├── public/
└── src/
    ├── Main.z42          # 入口：按配置挂载 WebPlatformAdapter
    └── App.z42           # 纯 IComponent + Signal<T>，不直接 import DOM/Canvas 细节
```

- 特点：开发期和运行期均可动态在 **DOM 渲染**与 **Canvas2D/WebGPU 图形渲染**之间切换，应用状态（`Signal<T>`）自动保留。

### 2.3 `server`（纯后端服务 — 无 UI）

```text
my-api/
├── z42.toml              # 仅依赖 zorb.core / zorb.app / zorb.rpc / zorb.server（零 UI / 零 HTML）
├── zorb.toml             # [server] listen = "0.0.0.0:8080"
└── src/
    ├── Main.z42          # AppBuilder.Create("my-api").UsePlatform(ServerHost.Http(...))
    ├── Routes/
    └── Services/
```

- 特点：Server 本身就是 `IApp` 的一种；不引入 `zorb.ui`、`zorb.render` 或 `zorb.html`，包体积与编译时间极小。

### 2.4 `app`（跨端客户端：Web + Desktop + Mobile）

```text
my-app/
├── z42.toml              # 含 [platform.wasm] / [platform.desktop] / [platform.ios] / [platform.android]
├── zorb.toml             # 声明 targets = ["web", "desktop", "mobile"] 及各端渲染策略
├── src/
│   ├── App.z42           # 100% 平台无关的共享组件与状态（零平台 import）
│   └── Main.z42          # 统一入口，由目标配置注入对应 IPlatformAdapter
└── platforms/            # （默认不生成！仅当需要自定义原生能力时按需创建）
    ├── web/
    ├── desktop/
    └── mobile/
```

### 2.5 `fullstack`（全栈工作区：Server + 多端 Client + 共享契约）

```text
my-fullstack/
├── z42.workspace.toml    # 显式 DAG：shared ← server, shared ← client
├── zorb.toml             # 统一配置 dev 联调端口、API 代理与各端渲染策略
├── shared/               # 纯 z42 模型、校验规则、IRpcService 契约（零平台依赖）
│   ├── shared.z42.toml
│   └── src/
├── server/               # Server IApp：HTTP / RPC 实现 + 可选 zorb.html 做 SSR
│   ├── server.z42.toml
│   └── src/
└── client/               # Client IApp：一套 UI，面向 Web / Desktop / Mobile
    ├── client.z42.toml
    └── src/
```

> [!IMPORTANT]
> **为什么 `fullstack` 必须分 `shared / server / client` 三个包？**
> 1. **安全与隔离**：在编译期杜绝服务端敏感代码（DB 驱动、私钥、文件系统）泄漏到浏览器 WASM 或移动端。
> 2. **零胶水同步**：`shared/` 里的 DTO 与 RPC 接口改一个字段，前后端同时编译校验，无需额外 codegen。

---

## 3. 开发者如何写代码与配置

### 3.1 `zorb.toml`：应用级声明式配置

`z42.toml` 专注包依赖与构建参数，`zorb.toml` 专注应用级运行与渲染配置：

```toml
[app]
name = "playground"
template = "web"                  # site | web | server | app | fullstack
targets = ["web", "desktop"]

[render.web]
mode = "dom"                      # auto | dom | canvas
fallback = "canvas"

[render.desktop]
mode = "graphics"                 # auto | graphics | native

[dev]
port = 5173
server_port = 8080                # fullstack 模式下自动把 /api 与 /rpc 代理到后端
```

### 3.2 应用代码：所有类型共享同一套 `AppBuilder` 心智

**无头 Server 应用（不碰 UI）：**
```z42
IApp app = AppBuilder.Create("my-api")
    .UsePlatform(ServerHost.CreatePlatform(listenAddress: "0.0.0.0:8080"))
    .Build();
app.Start();
```

**跨端 UI 应用（不碰 HTML / DOM / 原生句柄）：**
```z42
IApp app = AppBuilder.Create("my-app")
    .UsePlatform(platform)                                   // 由目标入口注入 Web / Desktop / Mobile
    .UseUi(new RootPage(), RenderConfig.ForMode(mode))       // 可选 UI 特性：数据与渲染彻底分离
    .Build();
app.Start();

// 运行期按需动态切换渲染后端（例如 Web 端 DOM ↔ Canvas2D），组件状态保留
app.GetUiHost().SwitchBackend(RenderConfig.ForMode(RenderMode.Graphics));
```

**静态官网（显式在 Web/HTML 层装配文档壳）：**
```z42
var doc = new HtmlDocument("z42", "Systems language")
    .AddMetaProperty("og:type", "website")
    .AddStylesheet("./styles.css");

IStaticSiteExporter exporter = new StaticSiteExporter();
exporter.Export("docs", app, doc, assets);
```

---

## 4. 运行、调试、测试、导出与发布全流程

| 阶段 | 命令 | 行为说明 | 底层委派 |
|---|---|---|---|
| **创建** | `zorb new my-app -t fullstack` | 生成规范目录、`z42.toml`、`zorb.toml` 与可运行示例 | `zorb.cli` 模板引擎 |
| **本地开发** | `zorb dev` | 按模板自动启动：<br>• `site`：导出 + 本地静态预览服务器 + 监听重编<br>• `web`：编译 WASM + 本地 Dev Server + 热重载<br>• `server`：监听重编热重启<br>• `fullstack`：并行拉起 `server` + `client` 并自动代理 `/api` `/rpc`<br>• `app`：默认启动当前主机桌面端，或用 `--target web\|desktop\|ios\|android` 指定 | `z42 build` / `z42 run` |
| **切渲染调试** | `zorb dev --target web --renderer canvas` | 开发期一行参数直接验证同一 UI 树在 DOM 与 Canvas2D 下的行为 | 注入 `RenderConfig` |
| **单元测试** | `zorb test` | 基于 `InMemoryDomBridge` / `InMemoryCanvas2DBridge` / `InMemoryHttpServerBridge` 秒级无头测试 UI 交互、渲染切换与服务端接口 | `z42 test` |
| **构建** | `zorb build [--target ...]` | 编译目标 `.zpkg`；`site` 自动输出静态目录 `dist/` | `z42 build` |
| **平台导出** | `zorb export --target web\|desktop\|ios\|android` | 生成可编辑的 Web / CMake / Xcode / Gradle 工程，并注入对应 `platforms/<target>/native/` 桥接代码 | `z42 export --rid ...` |
| **发布交付** | `zorb publish --target ...` | 输出最终产物：静态站目录 / Server 单二进制 / Desktop 自包含包 / Mobile 归档 | `z42 publish` |

---

## 5. 由“怎么用”反推的框架模块划分

从上面的 5 种项目类型直接推导出**两条硬约束**：
1. **`server`（纯 API）不能被迫引入 UI / Render** → `zorb.app` 必须**只依赖 `zorb.core`**，UI/Render 以可选特性（Feature）挂载，而不是写死在 `IApp` 里。
2. **`site`（SSG）和 `fullstack` 的 `server/`（SSR）需要 HTML 渲染，但不需要浏览器 DOM/Canvas** → HTML 序列化与文档壳（`HtmlSsrRenderBackend`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`StaticSiteExporter`）应独立成轻量媒介包 **`zorb.html`**，而不是绑死在 `zorb.web` 里。

### 5.1 严格无环依赖图（DAG）

```mermaid
flowchart TD
    CORE["zorb.core\n(Signal / Computed / Subscription / Config)"]
    APP["zorb.app\n(IApp / IAppBuilder / IPlatformAdapter / Lifecycle / Features / Router)"]
    RPC["zorb.rpc\n(IRpcService / Codec / Transport)"]
    UI["zorb.ui\n(UiNode / UiStyle / VectorGraphic / IComponent / IUiDiffer)"]
    RENDER["zorb.render\n(IRenderBackend / ITextRenderer / IUiHost / Graphics Pipeline / UiFeature)"]
    HTML["zorb.html\n(IHtmlRenderer / HtmlSsrRenderBackend / HtmlDocument / MetaTag / StaticSiteExporter)"]

    WEB["platforms/web\nzorb.web + native/"]
    DESKTOP["platforms/desktop\nzorb.desktop + native/"]
    MOBILE["platforms/mobile\nzorb.mobile + native/"]
    SERVER["platforms/server\nzorb.server + native/"]
    CLI["cli/zorb.cli"]

    APP --> CORE
    RPC --> CORE
    UI --> CORE
    RENDER --> CORE
    RENDER --> UI
    RENDER --> APP
    HTML --> CORE
    HTML --> UI
    HTML --> RENDER
    HTML --> APP

    WEB --> APP
    WEB --> RENDER
    WEB --> HTML
    WEB --> RPC

    DESKTOP --> APP
    DESKTOP --> RENDER
    DESKTOP --> RPC

    MOBILE --> APP
    MOBILE --> RENDER
    MOBILE --> RPC

    SERVER --> APP
    SERVER --> RPC

    CLI --> CORE
```

### 5.2 各目录职责一览

```text
zorb/
├── src/
│   ├── core/                     # 跨端共享基础（零 UI、零 HTML、零平台）
│   │   ├── zorb.core/            # 响应式状态与基础配置
│   │   └── zorb.rpc/             # 前后端共享 RPC 契约与编解码
│   ├── app/                      # 统一应用内核（只依赖 zorb.core；Web/Desktop/Mobile/Server 全共享）
│   │   └── zorb.app/             # IApp / IAppBuilder / IPlatformAdapter / Feature 容器 / Router
│   ├── ui/                       # 纯声明式 UI 数据模型（只依赖 zorb.core，零渲染依赖）
│   │   └── zorb.ui/              # UiNode / UiStyle / VectorGraphic / IComponent / IUiDiffer
│   ├── render/                   # 可插拔渲染运行时与媒介层（客户端 / SSR / SSG 按需引入）
│   │   ├── zorb.render/          # IRenderBackend / ITextRenderer / IUiHost / GraphicsRenderBackend / UiFeature
│   │   └── zorb.html/            # HTML 媒介层：HtmlSsrRenderBackend / HtmlDocument / MetaTag / StaticSiteExporter
│   ├── platforms/                # 4 个对称目标平台（全部实现 IPlatformAdapter + native/ 原生桥）
│   │   ├── web/{zorb.web, native}         # DOM / Canvas2D / WebGPU + WASM/JS 桥
│   │   ├── desktop/{zorb.desktop, native} # 桌面窗口 + Skia/WGPU + Rust/C ABI 桥
│   │   ├── mobile/{zorb.mobile, native}   # iOS/Android 生命周期 + Metal/Vulkan + Swift/Kotlin 桥
│   │   └── server/{zorb.server, native}   # HTTP/WebSocket/TLS 监听桥（可按需组合 zorb.html 做 SSR）
│   └── cli/
│       └── zorb.cli/             # zorb new / dev / build / test / export / publish
└── examples/
    ├── hello-zorb/
    ├── z42-site/                 # site 模板标杆（官方首页）
    └── ...                       # 后续补充 playground（web）、api-server（server）、fullstack 示例
```

### 5.3 不同用户项目类型的最小依赖组合

| 用户项目类型 | 实际引入的框架包 | 零冗余证明 |
|---|---|---|
| `site`（静态官网） | `zorb.core` + `zorb.app` + `zorb.ui` + `zorb.render` + `zorb.html` | 不引浏览器 DOM/Canvas、不引 Server、不引 RPC |
| `server`（纯 API） | `zorb.core` + `zorb.app` + `zorb.rpc` + `zorb.server` | **完全零 UI、零 Render、零 HTML** |
| `server`（SSR 全栈） | `zorb.core` + `zorb.app` + `zorb.rpc` + `zorb.server` + `zorb.ui` + `zorb.render` + `zorb.html` | 可做 HTML SSR，但仍不引浏览器 `zorb.web` |
| `web`（浏览器 App） | `zorb.core` + `zorb.app` + `zorb.ui` + `zorb.render` + `zorb.web` | DOM + Canvas2D 双后端动态切换 |
| `desktop` / `mobile` | `zorb.core` + `zorb.app` + `zorb.ui` + `zorb.render` + `zorb.desktop` / `zorb.mobile` | 零 HTML、零浏览器代码 |

---

## 6. 已确认的关键架构决策

1. **`zorb.app` 去 UI 化（已落地）**：`zorb.app` 只依赖 `zorb.core`，UI/渲染通过 `IAppFeature` 扩展点（`zorb.render` 中的 `UiApp.UseUi(...)` / `UiApp.RequireHost(app)`）按需挂载，纯 `server` 应用零 UI / 零 Render 依赖。
2. **独立 `src/render/zorb.html`（已落地）**：`HtmlSsrRenderBackend`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`StaticSiteExporter`、`HtmlHost` 独立为 `Zorb.Html`，`site`（SSG）和 `server`（SSR）无需依赖浏览器 `zorb.web`。
3. **独立 `src/ui/zorb.ui`（已落地）**：`zorb.ui` 独立为一级目录 `src/ui/zorb.ui`，与 `src/core/`、`src/app/`、`src/render/`、`src/platforms/`、`src/cli/` 并列。
