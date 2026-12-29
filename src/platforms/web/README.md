# `src/platforms/web/` — Web / WASM 原生桥接（占位）

后续将在此目录实现浏览器端 JS / TypeScript / WASM 宿主桥接，对接：

- `Zorb.Render.Html.IDomBridge`（浏览器 DOM 挂载、增量更新与事件监听）
- `Zorb.Render.Graphics.IGraphicsContext`（浏览器 Canvas2D / WebGPU 后端 API 实现）
- `@z42/wasm` 宿主加载器与水合入口
