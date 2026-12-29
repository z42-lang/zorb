# src/platforms/mobile/native/

Mobile（iOS / Android）宿主侧原生接口与绑定实现（Swift / Kotlin / C ABI）：
- 对接 `zorb.mobile/src/Native/IMobileNativeBridge.z42` 定义的 `IMobileLifecycleBridge`（前后台生命周期）与 `IMobileSurfaceBridge`（Metal / Vulkan / Skia 渲染表面）。
