# `src/rpc/` — Full-Stack Typed RPC Subsystem

Independent RPC layer depending **only** on `zorb.core` (zero UI, render, runtime, or app dependencies).

## Structure

- `zorb.rpc/` (`Zorb.Rpc`):
  - `src/contracts/` — `IRpcService`, `RpcStatusCode`, `RpcError`, `RpcRequest`, `RpcResponse`, `RpcContext`, `IRpcMiddleware`, `RpcMiddlewarePipeline`
  - `src/codec/` — `IRpcCodec`, `JsonTextRpcCodec`, `RpcWireFormat`
  - `src/server/` — `IRpcServiceRegistry`, `IRpcDispatcher`, `RpcDispatcher`
  - `src/client/` — `IRpcTransport`, `InMemoryRpcTransport`, `IRpcHttpSender`, `HttpRpcTransport`, `IRpcClient`, `RpcClient`
