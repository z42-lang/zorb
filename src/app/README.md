# src/app/

## 职责

统一跨端应用内核（`Zorb.App`），对标 .NET Generic Host，**只依赖 `zorb.core`**，零 UI、零渲染、零 HTML 依赖：定义所有 Web / Desktop / Mobile / Server / Worker 应用共享的生命周期、装配入口、分层配置（`IConfiguration`）、轻量 DI 服务容器（`IServiceRegistry` / `IServiceResolver`）、可选特性扩展（`IAppFeature`）与泛型路由（`IRouter<T>`）。UI 与渲染通过 `zorb.render` 的 `UiApp.UseUi(...)` 按需挂载。

## 功能索引

| 包 | 命名空间 | 核心接口 |
|---|---|---|
| [zorb.app](zorb.app/zorb.app.z42.toml) | `Zorb.App` | `IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>`、`WorkerHost` |

## 如何测试验证

```sh
z42 test src/app/zorb.app
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [数据与渲染分离架构](../../docs/internals/src/rendering-architecture.md)
