# src/core/

## 职责

平台无关的框架基础层：提供响应式状态、配置基元与前后端强类型 RPC 契约（零 UI、零 HTML、零平台宿主依赖）。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.core](zorb.core/zorb.core.z42.toml) | `Zorb.Core` | 响应式状态（`Signal` / `Computed`）、订阅与基础配置原语 |
| [zorb.rpc](zorb.rpc/zorb.rpc.z42.toml) | `Zorb.Rpc` | 前后端共享的强类型 RPC 服务契约、序列化与传输抽象 |

## 如何测试验证

```sh
z42 build --workspace
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [实现内幕](../../docs/internals/src/README.md)
