# src/platforms/

## 职责

按目标平台物理隔离的平台实现与原生接口层。每个平台目录下包含两层：
- `zorb.<platform>/`：z42 托管实现（实现 `Zorb.App.IPlatformAdapter`、`Zorb.Render.IRenderBackend` 等，并在 `src/Native/` 收口 z42 侧原生互操作接口契约）。
- `native/`：宿主侧原生接口绑定与桥接实现（Web JS/WASM、Desktop Rust/C ABI、Mobile Swift/Kotlin）。

各平台之间严禁互相依赖。

## 功能索引

| 平台目录 | z42 包 | 宿主原生目录 | 目标平台 |
|---|---|---|---|
| `web/` | [zorb.web](web/zorb.web/zorb.web.z42.toml) | [web/native](web/native/README.md) | Browser / WASM（DOM + Canvas2D/WebGPU + HTML SSR/SSG、`HtmlDocument`、`MetaTag`） |
| `desktop/` | [zorb.desktop](desktop/zorb.desktop/zorb.desktop.z42.toml) | [desktop/native](desktop/native/README.md) | macOS / Windows / Linux |
| `mobile/` | [zorb.mobile](mobile/zorb.mobile/zorb.mobile.z42.toml) | [mobile/native](mobile/native/README.md) | iOS / Android |
| `server/` | [zorb.server](server/zorb.server/zorb.server.z42.toml) | [server/native](server/native/README.md) | Server（HTTP / WebSocket / RPC / SSR 作为统一 `IApp` 运行） |

## 如何测试验证

```sh
z42 test src/platforms/web/zorb.web
z42 test src/platforms/server/zorb.server
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [数据与渲染分离架构](../../docs/internals/src/rendering-architecture.md)
