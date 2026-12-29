# docs/agent/ — AI 协作规范

**每次会话先读**：本文件 · [workflow.md](rules/workflow.md) · [architecture.md](rules/architecture.md)。

## 子系统路由

读代码前先读对应目录的 `README.md`：

| 要动什么 | 目录 README | 关联文档 |
|---|---|---|
| 框架基础（core） | [src/core](../../src/core/README.md) | [internals](../../docs/internals/src/README.md) · [architecture](rules/architecture.md) |
| 全栈 RPC 子系统（rpc） | [src/rpc](../../src/rpc/README.md) | [module-dependency-graph](../../docs/internals/src/module-dependency-graph.md) · [architecture](rules/architecture.md) |
| 声明式 UI 模型（ui） | [src/ui](../../src/ui/README.md) | [rendering-architecture](../../docs/internals/src/rendering-architecture.md) · [architecture](rules/architecture.md) |
| 窗口、消息与事件循环（window） | [src/window](../../src/window/README.md) | [module-dependency-graph](../../docs/internals/src/module-dependency-graph.md) · [architecture](rules/architecture.md) |
| 渲染抽象与引擎（render / html / graphics） | [src/render](../../src/render/README.md) | [rendering-architecture](../../docs/internals/src/rendering-architecture.md) · [architecture](rules/architecture.md) |
| 响应式 UI 运行时（runtime） | [src/runtime](../../src/runtime/README.md) | [module-dependency-graph](../../docs/internals/src/module-dependency-graph.md) · [architecture](rules/architecture.md) |
| 应用内核与各应用类型（app / server / web / client） | [src/app](../../src/app/README.md) | [architecture](rules/architecture.md) |
| 原生宿主桥接占位（web / desktop / mobile / server） | [src/platforms](../../src/platforms/README.md) | [internals](../../docs/internals/src/README.md) · [architecture](rules/architecture.md) |
| 确定性测试工具包（testing） | [src/testing](../../src/testing/README.md) | [workflow](rules/workflow.md) · [architecture](rules/architecture.md) |
| 开发者 CLI | [src/cli](../../src/cli/README.md) | [reference](../../docs/reference/src/README.md) |
| 端到端测试 / 基准 | [src/tests](../../src/tests/README.md) · [src/benches](../../src/benches/README.md) | [workflow](rules/workflow.md) |
| 自动化脚本（xtask） | [scripts](../../scripts/README.md) | [architecture](rules/architecture.md) |
| 文档 | [docs](../README.md) | — |
