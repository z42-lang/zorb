# src/runtime/

## 职责

独立 UI 运行时层（`Zorb.Runtime`），只依赖 `zorb.core`、`zorb.ui` 与 `zorb.render`（**零 `zorb.app` / `zorb.window` / 具体渲染后端依赖**），将原先集中在 `UiHost` 的职责拆分为独立可测试子组件：

- `BatchScheduler`：自动合帧与批量状态更新调度（同一帧内多次 `Signal` 变更合并为单次刷新，支持 `Batch(...)` 事务与 `IFrameScheduler`）
- `ComponentRuntime`：组件构建、响应式订阅、`IStatefulComponent` 挂载/卸载生命周期与 `IErrorBoundary` 异常恢复
- `Reconciler`：委托 `IUiDiffer` 生成最小增量 `UiPatch` 并提交至当前 `IRenderBackend`
- `EventDispatcher` & `FocusManager`：路径事件分发、基于 `IHitTester` 的指针坐标命中分发与焦点管理
- `UiHost`：统一外观，支持运行期安全热切换渲染后端（新后端初始化失败时保留旧后端不丢失状态）

## 如何测试验证

```sh
z42 test src/runtime/zorb.runtime
```
