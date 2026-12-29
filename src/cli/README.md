# src/cli/

## 职责

面向应用开发者的 `zorb` CLI 工具：负责工程脚手架（`new`）、本地全栈开发服务器与热重载（`dev`），以及在 z42 SDK（`z42` / `z42b` / `z42c`）之上编排多端构建、运行与打包发布。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.templates](zorb.templates/zorb.templates.z42.toml) | `Zorb.Templates` | 可复用 `.NET` 风格 9 模板引擎与脚手架（`site`/`web`/`webapi`/`worker`/`desktop`/`mobile`/`app`/`fullstack`/`uilib`） |
| [zorb.cli](zorb.cli/zorb.cli.z42.toml) | `Zorb.Cli` | 面向开发者的 `zorb` CLI 入口（`new list` / `new <template>` 等） |

## 如何测试验证

```sh
z42 test src/cli/zorb.templates
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- new list
z42 run src/cli/zorb.cli/zorb.cli.z42.toml -- new site -n my-site
```

## 关联文档

- [参考手册](../../docs/reference/src/README.md)
- [架构与组织规范](../../docs/agent/rules/architecture.md)
