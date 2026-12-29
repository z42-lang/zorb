# zorb 架构与代码组织规范

参考 [z42 code-organization](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/code-organization.md) 制定。

## 一、面向接口与子组件独立原则

- **面向接口编程**：所有跨子组件调用必须通过公开接口（`ISignal<T>`、`IBuildContext`、`IComponent`、`IUiDiffer`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`IRenderBackend`、`IRendererRegistry`、`IUiHost`、`ISsrRenderer`、`IDomBridge`、`ICanvas2DBridge`），对调用方透明，不暴露内部实现细节。
- **子组件独立**：状态、UI 数据树与 Diff、渲染调度与布局管线、各平台桥接物理分层，可独立替换和单测。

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
  ├────────────┬────────────┤
  ▼            ▼            ▼
zorb.web / zorb.desktop   zorb.server
     / zorb.mobile
```

- **核心数据层（`src/core/`）**：`zorb.core` / `zorb.ui` / `zorb.rpc` 零渲染实现依赖、零平台宿主依赖；业务 UI 组件库只需依赖 `zorb.core` + `zorb.ui`。
- **渲染运行时层（`src/render/`）**：`zorb.render` 只依赖 `zorb.core` + `zorb.ui`，提供可插拔的渲染宿主、注册表、图形渲染管线与 SSR HTML 渲染器。
- **平台适配层（`src/platforms/`）**：`zorb.web`、`zorb.desktop`、`zorb.mobile` 彼此物理隔离，严禁互相依赖；原生桥接代码各自收口在对应平台包内。
- **服务端层（`src/server/`）**：依赖 `zorb.core`、`zorb.ui`、`zorb.rpc`、`zorb.render`，不依赖桌面或移动端宿主。

## 三、包与命名空间约定

- **包名**：全小写、点分层级（`zorb.core`、`zorb.ui`、`zorb.rpc`、`zorb.render`、`zorb.server`、`zorb.web`、`zorb.desktop`、`zorb.mobile`、`zorb.cli`）。
- **清单命名**：成员清单使用 `<包名>.z42.toml`，示例工程使用 `z42.toml`。
- **命名空间**：帕斯卡命名与包名一一对应（如 `zorb.render` → `Zorb.Render`）。

## 四、三层委派原则（CI → xtask → z42 SDK）

- CI workflow 只调用 `xtask`，不在 YAML 内联构建与测试脚本。
- `xtask` 尽量委派给 `z42` / `z42b` / `z42c` SDK 工具，不平行重造构建逻辑。
- 各包开启 `[lints] "style.fnLinesHard" = "error"`，不以新增豁免掩盖新违规。
