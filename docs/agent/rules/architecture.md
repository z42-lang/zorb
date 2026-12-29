# zorb 架构与代码组织规范

参考 [z42 code-organization](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/code-organization.md) 制定。

## 一、包分层与严格 DAG 依赖

所有包的依赖关系统一登记在根 [z42.workspace.toml](../../../z42.workspace.toml) 的 `[workspace.build.graph]`，必须严格无环：

```text
           zorb.cli
              │
              ▼
  ┌─────── zorb.core ───────┐
  │            │            │
  ▼            ▼            ▼
zorb.ui    zorb.rpc    (foundation)
  │         │    │
  ├─────────┤    └──────────┐
  ▼         ▼               ▼
zorb.web / zorb.desktop   zorb.server
     / zorb.mobile
```

- **平台无关层（`src/core/`）**：禁止引入任何 Web / Desktop / Mobile / Server 的具体宿主依赖。
- **平台适配层（`src/platforms/`）**：`zorb.web`、`zorb.desktop`、`zorb.mobile` 彼此物理隔离，严禁互相依赖；原生桥接代码（如有）各自收口在对应平台包内。
- **服务端层（`src/server/`）**：只依赖 `zorb.core` 与 `zorb.rpc`（需要 SSR 时按契约接入 `zorb.ui`），不依赖桌面或移动端宿主。

## 二、包与命名空间约定

- **包名**：全小写、点分层级（`zorb.core`、`zorb.ui`、`zorb.rpc`、`zorb.server`、`zorb.web`、`zorb.desktop`、`zorb.mobile`、`zorb.cli`）。
- **清单命名**：成员清单使用 `<包名>.z42.toml`，示例工程使用 `z42.toml`。
- **命名空间**：帕斯卡命名与包名一一对应（如 `zorb.core` → `Zorb.Core`、`zorb.ui` → `Zorb.UI`）。

## 三、三层委派原则（CI → xtask → z42 SDK）

- CI workflow 只调用 `xtask`，不在 YAML 内联构建与测试脚本。
- `xtask` 尽量委派给 `z42` / `z42b` / `z42c` SDK 工具，不平行重造构建逻辑。
- 各包开启 `[lints] "style.fnLinesHard" = "error"`，不以新增豁免掩盖新违规。
