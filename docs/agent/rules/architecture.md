# zorb 架构与代码组织规范

参考 [z42 code-organization](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/code-organization.md) 制定。

## 一、面向接口与子组件独立原则

- **面向接口编程**：所有跨子组件调用必须通过公开接口（`ISignal<T>`、`IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>`、`IBuildContext`、`IComponent`、`IUiDiffer`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`Zorb.Render.Html.IHtmlRenderer`/`IHtmlDocument`/`IStaticSiteExporter`、`Zorb.Render.Dom.IDomBridge`、`Zorb.Render.Canvas.ICanvas2DBridge`、`Zorb.App.Server.IHttpServerBridge`、`Zorb.App.Native.INativeWindowBridge`/`INativeLifecycleBridge`/`INativeGraphicsBridge`），对实现细节透明。
- **子组件独立与严格边界纯净**：
  - `src/core/` 只放最基础的语言级响应式原语与 RPC 契约，**不含** `RenderConfig`、`AppConfig`、UI 或应用组装。
  - `src/ui/` 只放纯声明式 UI 数据模型与组件逻辑，**只依赖 `zorb.core`**，不含渲染配置或后端。
  - `src/render/` 只负责渲染抽象与各具体渲染后端实现（HTML / DOM / Canvas），**绝不反向依赖 `zorb.app`**。
  - `src/app/` 负责最底层应用抽象（`zorb.app`：配置、DI、路由、生命周期，零 UI/渲染）及各应用类型组装（`zorb.app.server`、`zorb.app.web`、`zorb.app.native`）。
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
             │             │       /      │      \
             │             │      ▼       ▼       ▼
             │             │    .html   .dom   .canvas
             │             │      │       │       │
             ▼             ▼      ▼       ▼       ▼
          src/app/ 具体应用类型组装：
          ├── zorb.app.server  → core, rpc, app（纯后端，零 UI/Render/HTML）
          ├── zorb.app.web     → core, rpc, app, ui, render{,.dom,.canvas,.html}
          └── zorb.app.native  → core, rpc, app, ui, render（Desktop & Mobile，零 Web/HTML）

          src/platforms/（纯原生宿主桥接占位，与托管包解耦）
          ├── web/      # JS / WASM 宿主实现 IDomBridge / ICanvas2DBridge
          ├── desktop/  # Rust / C ABI 窗口与 Skia/WGPU 表面
          ├── mobile/   # iOS Swift / Android Kotlin 宿主壳
          └── server/   # z42.net 真实网络传输监听器
```

## 三、包与命名空间约定

- **包名**：全小写、点分层级，13 个工作区包：
  `zorb.core`、`zorb.rpc`、`zorb.ui`、`zorb.render`、`zorb.render.html`、`zorb.render.dom`、`zorb.render.canvas`、`zorb.app`、`zorb.app.server`、`zorb.app.web`、`zorb.app.native`、`zorb.templates`、`zorb.cli`。
- **清单命名**：成员清单使用 `<包名>.z42.toml`，示例工程使用 `z42.toml`。
- **命名空间**：帕斯卡命名与包名一一对应（如 `zorb.render.html` → `Zorb.Render.Html`、`zorb.app.native` → `Zorb.App.Native`）。

## 四、三层委派原则（CI → xtask → z42 SDK）

- CI workflow 只调用 `xtask`，不在 YAML 内联构建与测试脚本。
- `xtask` 尽量委派给 `z42` / `z42b` / `z42c` SDK 工具，不平行重造构建逻辑。
- 各包开启 `[lints] "style.fnLinesHard" = "error"`，不以新增豁免掩盖新违规。
