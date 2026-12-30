# `src/platforms/web/` — Real Browser & `@z42/wasm` Host Bridge

Physically isolated from the managed workspace DAG (`z42.workspace.toml`). Connects zorb's platform-agnostic interfaces to live browser DOM, HTML5 Canvas2D/WebGPU, `requestAnimationFrame`, `window.history`, and `@z42/wasm`.

## Contents

- **`zorb.platform.web/` (`Zorb.Platform.Web`)** — Managed z42 bridge implementations emitting structured JSON host commands (`@@ZORB:{...}` over `IWebHostChannel`):
  - `BrowserDomBridge : IDomBridge` & `BrowserHydrationBridge : IHydrationBridge`
  - `BrowserGraphicsContext : IGraphicsContext` & `BrowserGraphicsContextFactory : IGraphicsContextFactory` (Canvas2D / WebGPU)
  - `BrowserFrameScheduler : IFrameScheduler` (`requestAnimationFrame`)
  - `BrowserWindow : IWindow`, `BrowserHistoryBridge : IBrowserHistoryBridge`, `BrowserWasmInteropBridge : IWasmInteropBridge`
- **`host/zorb-web-host.mjs`** — Zero-dependency browser ES module executing `@@ZORB:` frames onto live DOM elements and HTML5 `<canvas>` 2D surfaces, and wiring `@z42/wasm` (`Z42VM({ stdoutHandler })`) plus live click/input/resize callbacks.
