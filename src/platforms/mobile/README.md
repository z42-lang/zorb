# `src/platforms/mobile/` — Mobile 原生桥接（占位）

后续将在此目录实现 iOS (Swift) 与 Android (Kotlin) 原生移动端宿主桥接，对接：

- `Zorb.App.Native.INativeLifecycleBridge`（前后台切换与系统生命周期回调）
- `Zorb.App.Native.INativeGraphicsBridge`（Metal / Vulkan / Skia 渲染表面）
