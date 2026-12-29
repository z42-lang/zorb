# .github/workflows/

zorb 的 CI 工作流统一遵循「CI → `xtask` → z42 SDK」三层委派原则：

- 构建、测试、文档校验与发布逻辑全部收口在 `scripts/`（`xtask`）中，workflow 只负责准备 z42 SDK 环境并调用 `xtask`。
- 待首批核心包与测试落地后，在此添加 `ci.yml` 与 `release.yml`。
