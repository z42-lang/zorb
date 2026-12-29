# docs/

zorb 项目文档总入口，沿用 z42 的「三本书 + agent 规范」分层结构。

## 结构

```text
docs/
├── learn/          学习手册      用 zorb 写全栈应用的人（学）
├── reference/      框架参考      用 zorb 写全栈应用的人（查）
├── internals/      实现内幕      参与开发 zorb 本身的人
└── agent/          AI 协作规范   给大模型的协作规则与架构约束
```

## 三本书

| 书 | 读者 | 回答什么 |
|---|---|---|
| [learn/](learn/src/README.md) | 应用开发者（**学**） | 如何从零搭建并部署 Web / Desktop / Mobile / Server 全栈应用 |
| [reference/](reference/src/README.md) | 应用开发者（**查**） | 包 API、CLI 命令、清单配置与平台能力契约 |
| [internals/](internals/src/README.md) | 框架开发者 | UI 渲染管线、响应式状态、RPC 协议、各平台桥接与开发基础设施 |

## 配套

- [docs/agent/README.md](agent/README.md) — AI 协作开工导航与规则索引
- 各 `src/<subsystem>/README.md` — 子系统目录职责、入口与验证命令
- 根 [README.md](../README.md) — 仓库门面与分流
