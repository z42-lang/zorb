# zorb 架构与代码组织规范

参考 [z42 code-organization](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/code-organization.md) 制定。

## 一、面向接口与子组件独立原则

- **面向接口编程**：所有跨子组件调用必须通过公开接口（`ISignal<T>`、`IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>`、`IBuildContext`、`IComponent`、`IUiDiffer`、`IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`Zorb.Render.Html.IHtmlRenderer`/`IHtmlDocument`/`IStaticSiteExporter`/`IDomBridge`、`Zorb.Render.Graphics.IGraphicsContext`/`ILayoutEngine`/`ISceneBuilder`、`Zorb.App.Server.IHttpServerBridge`、`Zorb.App.Client.IClientWindowBridge`/`IClientLifecycleBridge`），对实现细节透明。
- **子组件独立与严格边界纯净**：
  - `src/core/` 只放最基础的语言级响应式原语与 RPC 契约，**不含** `RenderConfig`、`AppConfig`、UI 或应用组装。
  - `src/ui/` 只放纯声明式 UI 数据模型与组件逻辑，**只依赖 `zorb.core`**，不含渲染配置或后端。
  - `src/render/` 负责纯渲染抽象（`zorb.render`）与两大正交渲染引擎（`zorb.render.html` 合并 HTML/DOM；`zorb.render.graphics` 统一跨平台 GPU/2D 渲染），**绝不反向依赖 `zorb.app`**。
  - `src/app/` 负责最底层应用抽象（`zorb.app`：配置、DI、路由、生命周期，零 UI/渲染）及各应用类型组装（`zorb.app.server`、`zorb.app.web`、`zorb.app.client`）。
  - `src/platforms/` 纯粹存放各平台原生宿主桥接（JS/WASM、Rust/C ABI、Swift/Kotlin、`z42.net`），当前占位。

## 二、包分层与严格 DAG 依赖

所有包的依赖关系统一登记在根 [z42.workspace.toml](../../../z42.workspace.toml) 的 `[workspace.build.graph]`，必须严格无环：

```text
          zorb.cli ──► zorb.templates
                           │
                           ▼
             ┌──────── zorb.core ────────┬────────────┐
             │             │             │            │
             ▼             ▼             ▼            ▼
          zorb.app      zorb.rpc      zorb.ui         │
             │             │             │            │
             │             │             ▼            │
             │             │        zorb.render ◄─────┘
             │             │        (零 app 依赖)
             │             │         /        \
             │             │        ▼          ▼
             │             │  .render.html  .render.graphics
             │             │  (SSR + DOM)   (Canvas2D/WebGPU/Skia/WGPU/Metal/Vulkan)
             │             │        │          │
             ▼             ▼        ▼          ▼
          src/app/ 具体应用类型组装：
          ├── zorb.app.server  → core, rpc, app（纯后端，零 UI/Render/HTML）
          ├── zorb.app.web     → core, rpc, app, ui, render, render.html, render.graphics
          └── zorb.app.client  → core, rpc, app, ui, render, render.graphics（Desktop & Mobile，零 HTML）

          src/platforms/（纯原生宿主桥接占位，与托管包解耦）
          ├── web/      # JS / WASM 宿主实现 IDomBridge & IGraphicsContext(Canvas2D/WebGPU)
          ├── desktop/  # Rust / C ABI 窗口与 IGraphicsContext(Skia/WGPU)
          ├── mobile/   # iOS Swift / Android Kotlin 宿主壳与 IGraphicsContext(Metal/Vulkan)
          └── server/   # z42.net 真实网络传输监听器 (IHttpServerBridge)
```

## 三、包与命名空间约定

- **包名**：全小写、点分层级，12 个工作区包：
  `zorb.core`、`zorb.rpc`、`zorb.ui`、`zorb.render`、`zorb.render.html`、`zorb.render.graphics`、`zorb.app`、`zorb.app.server`、`zorb.app.web`、`zorb.app.client`、`zorb.templates`、`zorb.cli`。
- **清单命名**：成员清单使用 `<包名>.z42.toml`，示例工程使用 `z42.toml`。
- **命名空间**：帕斯卡命名与包名一一对应（如 `zorb.render.graphics` → `Zorb.Render.Graphics`、`zorb.app.client` → `Zorb.App.Client`）。

## 四、三层委派原则（CI → xtask → z42 SDK）

- CI workflow 只调用 `xtask`，不在 YAML 内联构建与测试脚本。
- `xtask` 尽量委派给 `z42` / `z42b` / `z42c` SDK 工具，不平行重造构建逻辑。
- 各包开启 `[lints] "style.fnLinesHard" = "error"`，不以新增豁免掩盖新违规。
