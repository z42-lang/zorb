# src/cli/

## 职责

面向应用开发者的 `zorb` CLI 工具：负责工程脚手架（`new`）、本地全栈开发服务器与热重载（`dev`），以及在 z42 SDK（`z42` / `z42b` / `z42c`）之上编排多端构建、运行与打包发布。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.cli](zorb.cli/zorb.cli.z42.toml) | `Zorb.Cli` | CLI 入口、开发服务器、多端构建与发布编排 |

## 如何测试验证

```sh
z42 run src/cli/zorb.cli/zorb.cli.z42.toml
```

## 关联文档

- [参考手册](../../docs/reference/src/README.md)
- [架构与组织规范](../../docs/agent/rules/architecture.md)
