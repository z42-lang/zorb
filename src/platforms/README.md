# `src/platforms/` — 原生平台宿主桥接层

本目录仅存放各操作系统的**原生宿主桥接实现（Host Bridges）**，当前为空占位，后续按里程碑逐步实现：

- `web/` — 浏览器 JS / WASM 宿主胶水（实现 `IDomBridge`、`ICanvas2DBridge`、事件派发、与 `@z42/wasm` 互操作）
- `desktop/` — 桌面端原生壳（Rust / C ABI 窗口管理与 Skia/WGPU 表面，实现 `INativeWindowBridge`、`INativeGraphicsBridge`）
- `mobile/` — 移动端原生壳（iOS Swift / Android Kotlin，实现 `INativeLifecycleBridge`、`INativeGraphicsBridge`）
- `server/` — 服务端真实网络传输桥接（对接 `z42.net` TCP/HTTP/TLS 监听器，实现 `IHttpServerBridge`）

> 所有 z42 托管的应用组装逻辑在 `src/app/`（`zorb.app` / `zorb.app.server` / `zorb.app.web` / `zorb.app.native`），渲染后端在 `src/render/`。
