# src/platforms/web/native/

Web / WASM 宿主侧原生接口与桥接实现（JS / TS / WASM glue）：
- 对接 `zorb.web/src/Native/IWebNativeBridge.z42` 定义的 `IDomBridge`（浏览器 DOM 操作与事件回传）与 `ICanvas2DBridge`（Canvas2D / WebGPU 绘制命令）。
- 后续对接 `z42` 的 `@z42/wasm` 宿主桥接与平台类库导出绑定机制。
