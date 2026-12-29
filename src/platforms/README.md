# `src/platforms/` — 原生平台宿主桥接层

本目录仅存放各操作系统的**原生宿主桥接实现（Host Bridges）**，当前为空占位，后续按里程碑逐步实现：

- `web/` — 浏览器 JS / WASM 宿主胶水（实现 `Zorb.Render.Html.IDomBridge` 与 `Zorb.Render.Graphics.IGraphicsContext` [Canvas2D/WebGPU]）
- `desktop/` — 桌面端原生壳（Rust / C ABI 窗口管理与 Skia/WGPU 表面，实现 `Zorb.App.Client.IClientWindowBridge`、`Zorb.Render.Graphics.IGraphicsContext`）
- `mobile/` — 移动端原生壳（iOS Swift / Android Kotlin，实现 `Zorb.App.Client.IClientLifecycleBridge`、`Zorb.Render.Graphics.IGraphicsContext` [Metal/Vulkan]）
- `server/` — 服务端真实网络传输桥接（对接 `z42.net` TCP/HTTP/TLS 监听器，实现 `Zorb.App.Server.IHttpServerBridge`）

> 所有 z42 托管的应用组装逻辑在 `src/app/`（`zorb.app` / `zorb.app.server` / `zorb.app.web` / `zorb.app.client`），渲染引擎在 `src/render/`（`zorb.render.html` / `zorb.render.graphics`）。
