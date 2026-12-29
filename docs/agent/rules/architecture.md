# zorb 架构与代码组织规范

参考 [z42 code-organization](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/code-organization.md) 制定。

## 一、面向接口与子组件独立原则

- **面向接口编程**：所有跨子组件调用必须通过公开接口（`ISignal<T>`、`IBuildContext`、`IComponent`、`IUiDiffer`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`IApp`、`IAppBuilder`、`IPlatformAdapter`、`IRouter`、各平台扩展接口如 `Zorb.Web.IHtmlRenderer`/`IHtmlDocument`/`IStaticSiteExporter` 及各平台 `src/Native/*` 桥接接口），对调用方透明。
- **子组件独立与平台边界纯净**：状态、UI 数据树、渲染管线、统一 App 抽象、各平台实现与原生接口物理分层；HTML / DOM / `<meta>` / `<link>` / `<script>` 等 Web 专属概念严禁泄漏进全平台的 `zorb.ui`、`zorb.render` 或 `zorb.app`。

## 二、包分层与严格 DAG 依赖

所有包的依赖关系统一登记在根 [z42.workspace.toml](../../../z42.workspace.toml) 的 `[workspace.build.graph]`，必须严格无环：

```text
           zorb.cli
              │
              ▼
  ┌─────── zorb.core ───────┐
  │                         │
  ▼                         ▼
zorb.ui                  zorb.rpc
  │                         │
  ▼                         │
zorb.render                 │
  │                         │
  ▼                         │
zorb.app                    │
  │                         │
  └────────────┬────────────┘
               ▼
src/platforms/（全部实现 IPlatformAdapter，Server 也是 App 的一种）
├── web/{zorb.web,native}          # DOM / Canvas2D / HTML SSR & HtmlDocument / StaticSiteExporter
├── desktop/{zorb.desktop,native}  # 桌面窗口与图形渲染
├── mobile/{zorb.mobile,native}    # 移动生命周期与图形表面
└── server/{zorb.server,native}    # HTTP / WebSocket / RPC / 无头或 SSR Server App
```

- **核心数据层（`src/core/`）**：`zorb.core` / `zorb.ui` / `zorb.rpc` 零渲染实现依赖、零平台宿主依赖。
- **渲染运行时层（`src/render/`）**：`zorb.render` 只依赖 `zorb.core` + `zorb.ui`，提供平台无关的可插拔渲染宿主、注册表、`ITextRenderer` 与统一图形管线。
- **应用抽象层（`src/app/`）**：`zorb.app` 提供跨端统一的 `IApp`、`IAppBuilder`、`IPlatformAdapter`、`IRouter`（支持带 UI 的应用与无头 Server 应用），不含任何 HTML / DOM / 平台专属类型。
- **平台实现与原生接口层（`src/platforms/`）**：按平台分目录（`web/`、`desktop/`、`mobile/`、`server/`），每个平台包含 z42 托管包（`zorb.<platform>/`，其 `src/Native/` 定义 z42 侧原生接口契约）与宿主原生实现目录（`native/`）；各平台之间严禁互相依赖。HTML 专属能力（`HtmlSsrRenderBackend`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`StaticSiteExporter`）归属 `platforms/web/zorb.web`。

## 三、包与命名空间约定

- **包名**：全小写、点分层级（`zorb.core`、`zorb.ui`、`zorb.rpc`、`zorb.render`、`zorb.app`、`zorb.server`、`zorb.web`、`zorb.desktop`、`zorb.mobile`、`zorb.cli`）。
- **清单命名**：成员清单使用 `<包名>.z42.toml`，示例工程使用 `z42.toml`。
- **命名空间**：帕斯卡命名与包名一一对应（如 `zorb.app` → `Zorb.App`）。

## 四、三层委派原则（CI → xtask → z42 SDK）

- CI workflow 只调用 `xtask`，不在 YAML 内联构建与测试脚本。
- `xtask` 尽量委派给 `z42` / `z42b` / `z42c` SDK 工具，不平行重造构建逻辑。
- 各包开启 `[lints] "style.fnLinesHard" = "error"`，不以新增豁免掩盖新违规。
