# `examples/fullstack-todo`

End-to-end full-stack workspace verifying `zorb.rpc`, `zorb.app.server`, `zorb.runtime`, and `zorb.app.web`:

- **`shared/` (`fullstack-todo.shared`)** — Depends ONLY on `zorb.core` + `zorb.rpc` (zero UI/Render/App deps). Defines `TodoItem`, `TodoValidation`, `ITodoService`, `TodoServiceBinder`, and `TodoServiceClient`.
- **`server/` (`fullstack-todo.server`)** — Pure headless `ServerApp` mounting `ExceptionMiddleware`, `CorsMiddleware`, `LoggingMiddleware`, `HealthEndpoint` (`/health`), and `RpcEndpoint` (`/rpc`) over `EndpointRouter`, running an end-to-end HTTP+RPC round-trip (`Add`, `Toggle`, `List`, `Remove`) with zero UI/Render/HTML dependencies.
- **`client/` (`fullstack-todo.client`)** — Interactive `WebApp` driving a reactive `Signal<List<TodoItem>>` component via typed `TodoServiceClient` + `HttpRpcTransport`.

## Run

```bash
# Server E2E round-trip (/health + /rpc/TodoService/*)
(cd server && z42 run)

# Client reactive UI + RPC round-trip
(cd client && z42 run)
```
