# `src/platforms/desktop/` — Desktop 原生桥接（占位）

后续将在此目录实现 macOS / Windows / Linux 原生桌面壳（Rust / C ABI），对接：

- `Zorb.App.Client.IClientWindowBridge`（窗口创建、标题、尺寸与关闭事件）
- `Zorb.Render.Graphics.IGraphicsContext`（Skia / WGPU 渲染表面）
