# src/core/

## 职责

平台无关的框架核心层：提供应用生命周期、响应式状态、声明式 UI 抽象树与前后端强类型 RPC 契约。本目录禁止依赖具体平台宿主（Web / Desktop / Mobile）或服务端实现，确保所有端都能零平台绑定地复用。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.core](zorb.core/zorb.core.z42.toml) | `Zorb.Core` | 应用生命周期、依赖注入、配置与响应式状态原语 |
| [zorb.ui](zorb.ui/zorb.ui.z42.toml) | `Zorb.UI` | 声明式 UI 节点树、布局、主题样式、事件与路由导航抽象 |
| [zorb.rpc](zorb.rpc/zorb.rpc.z42.toml) | `Zorb.Rpc` | 前后端共享的强类型 RPC 服务契约、序列化与传输抽象 |

## 如何测试验证

```sh
z42 build --workspace
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [实现内幕](../../docs/internals/src/README.md)
