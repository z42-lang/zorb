# src/app/

## 职责

应用抽象内核与各应用类型组装层：
- `zorb.app`：最底层的跨平台应用内核（`AppConfig`、`IApp`、`IAppBuilder`、`IAppFeature`、`IPlatformAdapter`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>`、`WorkerHost`），**只依赖 `zorb.core`**，零 UI / 零渲染 / 零 HTML。
- `zorb.app.server`：服务端应用（`ServerApp`、`IHttpServerBridge`），只依赖 `zorb.core` + `zorb.rpc` + `zorb.app`，**零 UI / 零渲染 / 零 HTML**。
- `zorb.app.web`：Web 与静态站应用（`WebApp`、`SiteApp`），将 `zorb.app` 与 `dom` / `canvas` / `html` 渲染后端组装，支持运行期动态切换。
- `zorb.app.native`：原生客户端应用（`NativeApp`、`DesktopApp`、`MobileApp`），覆盖 Desktop 与 Mobile，**零 Web / 零 HTML**。

## 功能索引

| 包 | 命名空间 | 核心类型 |
|---|---|---|
| [zorb.app](zorb.app/zorb.app.z42.toml) | `Zorb.App` | `IApp`、`IAppBuilder`、`IAppFeature`、`IConfiguration`、`IServiceRegistry`、`IRouter<T>`、`WorkerHost` |
| [zorb.app.server](zorb.app.server/zorb.app.server.z42.toml) | `Zorb.App.Server` | `ServerApp`、`ServerAppBuilder`、`IHttpServerBridge`、`InMemoryHttpServerBridge` |
| [zorb.app.web](zorb.app.web/zorb.app.web.z42.toml) | `Zorb.App.Web` | `WebApp`、`WebAppBuilder`、`SiteApp` |
| [zorb.app.native](zorb.app.native/zorb.app.native.z42.toml) | `Zorb.App.Native` | `NativeApp`、`DesktopApp`、`MobileApp`、`INativeWindowBridge`、`INativeLifecycleBridge`、`INativeGraphicsBridge` |

## 如何测试验证

```sh
z42 test src/app/zorb.app
z42 test src/app/zorb.app.server
z42 test src/app/zorb.app.web
z42 test src/app/zorb.app.native
```
