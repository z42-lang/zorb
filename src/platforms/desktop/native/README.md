# src/platforms/desktop/native/

Desktop（macOS / Windows / Linux）宿主侧原生接口与绑定实现（Rust / C ABI）：
- 对接 `zorb.desktop/src/Native/IDesktopNativeBridge.z42` 定义的 `IWindowNativeBridge`（原生窗口与事件循环）与 `IDesktopGraphicsBridge`（Skia / WGPU 图形上下文）。
