# zorb 人机协作工作流

参考 [z42 workflow](https://github.com/z42-lang/z42/blob/main/docs/agent/rules/workflow.md) 制定。

## 核心原则

1. **一个 PR 默认交付一个逻辑单元**：功能、测试与文档同步更新。
2. **优先用 z42 实现**：框架本体、CLI、测试与 `scripts/xtask` 均使用 z42 编写；仅在平台原生宿主桥接（如 Desktop/Mobile/WASM shim）确需 Rust / Swift / Kotlin / JS 时说明边界与理由。
3. **不保留过时兼容**：pre-1.0 阶段直接修正错误设计与命名，同步更新全部调用点，不堆砌临时绕过或豁免。
4. **测试先行与闭环**：
   - 单包单元测试放在 `<pkg>/tests/`。
   - 跨包与多端集成测试放在 `src/tests/`。
   - 新能力至少包含 1 个正常用例与 1 个边界/异常用例。
