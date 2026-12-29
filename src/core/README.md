# src/core/

## 职责

最基础的语言级原语层（零 UI、零渲染配置、零应用组装、零平台宿主依赖）。RPC 子系统已独立至 [src/rpc](../rpc/README.md)。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.core](zorb.core/zorb.core.z42.toml) | `Zorb.Core` | 响应式状态（`Signal<T>` / `Computed<T>`）、`ISubscription`、`IClock`、`IScheduler`、`ILogger`、`IEventBus`、`ZorbVersion` |

## 如何测试验证

```sh
z42 test src/core/zorb.core
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [实现内幕](../../docs/internals/src/README.md)
