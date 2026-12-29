# `src/testing/` — Framework Testing Kit (`zorb.testing`)

Optional, user-facing deterministic testing utilities (`Zorb.Testing`):

- `TestUiHost` — Zero-DOM / zero-GPU UI host driver with `ManualFrameScheduler`, `InMemoryDomBridge`, and `InMemoryGraphicsContext` factory, supporting `Click(path)`, `PumpFrame()`, `SwitchToGraphics()`, and `SwitchToDom()`.
- `TestServer` — Deterministic full-stack HTTP + RPC server test harness wiring `ServerApp`, `EndpointRouter`, `RpcDispatcher`, `InMemoryHttpServerBridge`, `HttpRpcTransport`, and `RpcClient`.
- `UiAssertions` — Declarative helpers for asserting on `UiNode` trees, `InMemoryDomBridge` logs, and `InMemoryGraphicsContext` draw commands.

> Production framework packages NEVER depend on `zorb.testing`.
