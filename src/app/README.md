# src/app/

## 职责

统一跨端应用抽象层（`Zorb.App`）：定义所有 Web / Desktop / Mobile / Server 应用共享的生命周期、装配入口、平台适配契约、页面路由与文档外壳，使业务应用完全面向 `IApp` / `IAppBuilder` / `IRouter` 编程，对平台实现与原生接口细节透明。

## 功能索引

| 包 | 命名空间 | 核心接口 |
|---|---|---|
| [zorb.app](zorb.app/zorb.app.z42.toml) | `Zorb.App` | `IApp`、`IAppBuilder`、`IPlatformAdapter`、`IRouter`、`IPageDocument` |

## 如何测试验证

```sh
z42 test src/app/zorb.app
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [数据与渲染分离架构](../../docs/internals/src/rendering-architecture.md)
