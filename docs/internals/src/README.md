# zorb 实现内幕

面向 zorb 框架维护者，记录核心机制与架构决策：

- 分层依赖图与包边界（`core` / `server` / `platforms` / `cli`）
- 响应式状态图与声明式 UI diff / 布局引擎
- 前后端共享 RPC 序列化与传输协议
- Web（WASM / DOM）、Desktop、Mobile（iOS / Android）宿主桥接机制
- 基于 z42 SDK 与 `xtask` 的构建、测试与发布基础设施
