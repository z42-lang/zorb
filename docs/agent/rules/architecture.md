# zorb 架构与代码组织规范

参考 [z42 code-organization](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/code-organization.md) 制定。

## 一、面向接口与子组件独立原则

- **面向接口编程**：所有跨子组件调用必须通过公开接口（`ISignal<T>`、`IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IRouter<T>`、`IBuildContext`、`IComponent`、`IUiDiffer`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`IRenderBackend`、`IRenderPlatform`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`IUiAppFeature`、`Zorb.Html.IHtmlRenderer`/`IHtmlDocument`/`IStaticSiteExporter` 及各平台 `src/Native/*` 桥接接口），对调用方透明。
- **子组件独立与平台边界纯净**：状态、无 UI 应用内核、UI 数据树、渲染运行时、HTML 媒介、各平台实现与原生接口物理分层；`zorb.app` 与 `zorb.server` 严禁依赖 UI / Render / HTML，HTML / DOM / `<meta>` 等媒介概念严禁泄漏进全平台包。

## 二、包分层与严格 DAG 依赖

所有包的依赖关系统一登记在根 [z42.workspace.toml](../../../z42.workspace.toml) 的 `[workspace.build.graph]`，必须严格无环：

```text
          zorb.cli
             │
             ▼
  ┌────── zorb.core ──────┬─────────────┐
  │          │            │             │
  ▼          ▼            ▼             ▼
zorb.app  zorb.rpc     zorb.ui          │
  │          │            │             │
  │          │            ▼             │
  ├──────────┼──────► zorb.render ◄─────┘
  │          │            │
  │          │            ▼
  │          │        zorb.html（HTML 媒介与 SSG/SSR，不依赖浏览器 DOM/Canvas）
  │          │            │
  ▼          ▼            ▼
src/platforms/（全部实现 IPlatformAdapter，Server 也是 App 的一种）
├── server/{zorb.server,native}    # 仅依赖 core / app / rpc（纯后端零 UI / 零 HTML）
├── web/{zorb.web,native}          # DOM / Canvas2D + WASM/JS 桥（复用 zorb.html）
├── desktop/{zorb.desktop,native}  # 桌面窗口与图形渲染（零 HTML）
└── mobile/{zorb.mobile,native}    # 移动生命周期与图形表面（零 HTML）
```

- **基础层（`src/core/`）**：`zorb.core` / `zorb.rpc` 零 UI、零渲染、零平台宿主依赖。
- **应用内核层（`src/app/`）**：`zorb.app` **只依赖 `zorb.core`**，提供全平台统一的 `IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IRouter<T>`。
- **声明式 UI 层（`src/ui/`）**：`zorb.ui` **只依赖 `zorb.core`**，提供纯数据 `UiNode`、`UiStyle`、`VectorGraphic`、`IComponent`、`IUiDiffer`，零渲染依赖。
- **渲染运行时与媒介层（`src/render/`）**：
  - `zorb.render`：平台与格式无关的可插拔渲染宿主、注册表、`ITextRenderer`、统一图形管线，以及挂载到 `IApp` 的 `UiAppFeature`（`UiApp.UseUi`）。
  - `zorb.html`：独立 HTML 媒介包（`HtmlSsrRenderBackend`、`HtmlDocument`、`MetaTag`、`StaticSiteExporter`、`HtmlHost`），供 `site` 官网、`server` SSR 与 `web` 复用。
- **平台实现与原生接口层（`src/platforms/`）**：按平台分目录（`web/`、`desktop/`、`mobile/`、`server/`），各自包含 `zorb.<platform>/`（含 `src/Native/` 接口契约）与宿主 `native/` 目录；各平台之间严禁互相依赖。

## 三、包与命名空间约定

- **包名**：全小写、点分层级（`zorb.core`、`zorb.app`、`zorb.rpc`、`zorb.ui`、`zorb.render`、`zorb.html`、`zorb.web`、`zorb.desktop`、`zorb.mobile`、`zorb.server`、`zorb.templates`、`zorb.cli`）。
- **清单命名**：成员清单使用 `<包名>.z42.toml`，示例工程使用 `z42.toml`。
- **命名空间**：帕斯卡命名与包名一一对应（如 `zorb.html` → `Zorb.Html`）。

## 四、三层委派原则（CI → xtask → z42 SDK）

- CI workflow 只调用 `xtask`，不在 YAML 内联构建与测试脚本。
- `xtask` 尽量委派给 `z42` / `z42b` / `z42c` SDK 工具，不平行重造构建逻辑。
- 各包开启 `[lints] "style.fnLinesHard" = "error"`，不以新增豁免掩盖新违规。
