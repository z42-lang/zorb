# scripts/

## 职责

仓库级开发、构建、测试、文档校验与发布自动化入口（`xtask`），全部使用 z42 编写。遵循「CI → xtask → z42 SDK」三层委派原则，本地与 CI 共用同一命令面。

## 功能索引

| 功能 | 入口 / 文件 |
|---|---|
| `xtask` CLI 入口 | [src/Main.z42](src/Main.z42) |
| 工程清单 | [xtask.z42.toml](xtask.z42.toml) |

## 如何测试验证

```sh
z42 run scripts/xtask.z42.toml
```

## 关联文档

- [架构与组织规范](../docs/agent/rules/architecture.md)
- [AI 协作工作流](../docs/agent/rules/workflow.md)
