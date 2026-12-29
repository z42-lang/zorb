# src/platforms/server/native/

Server 宿主侧底层传输与原生桥接实现（`z42.net` / OS Socket / TLS）：
- 对接 `zorb.server/src/Native/IServerNativeBridge.z42` 定义的 `IHttpServerBridge`（HTTP / WebSocket 监听与请求派发）。
- Server 作为 `Zorb.App.IApp` 的一种目标平台运行，业务应用通过 `AppBuilder.Create(...).UsePlatform(ServerHost.CreatePlatform(...))` 统一装配。
