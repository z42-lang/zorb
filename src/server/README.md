# src/server/

## 职责

服务端运行时与后端开发包：提供 HTTP / WebSocket 服务、路由、中间件、服务端渲染（SSR）及 `Zorb.Rpc` 服务端托管能力。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.server](zorb.server/zorb.server.z42.toml) | `Zorb.Server` | HTTP / WebSocket 宿主、路由、中间件、SSR 与 RPC 服务端派发 |

## 如何测试验证

```sh
z42 build src/server/zorb.server/zorb.server.z42.toml
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [实现内幕](../../docs/internals/src/README.md)
