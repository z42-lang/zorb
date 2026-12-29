# src/app/

## 职责

统一跨端应用抽象层（`Zorb.App`）：定义所有 Web / Desktop / Mobile / Server 应用共享的生命周期、装配入口、平台适配契约与路由（支持有 UI 树的应用与无头 Server 应用），完全面向 `IApp` / `IAppBuilder` / `IPlatformAdapter` / `IRouter` 编程，不掺入任何 HTML、DOM 或平台原生细节。

## 功能索引

| 包 | 命名空间 | 核心接口 |
|---|---|---|
| [zorb.app](zorb.app/zorb.app.z42.toml) | `Zorb.App` | `IApp`、`IAppBuilder`、`IPlatformAdapter`、`IRouter` |

## 如何测试验证

```sh
z42 test src/app/zorb.app
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [数据与渲染分离架构](../../docs/internals/src/rendering-architecture.md)
