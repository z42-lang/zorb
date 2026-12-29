# src/render/

## 职责

渲染运行时与可插拔渲染管线子系统，负责将 `zorb.ui` 的纯数据组件树（`UiNode`）和增量补丁（`UiPatch`）对接到任意渲染后端（DOM / 图形 API / 原生控件 / 文本或标记序列化 / Headless 测试后端），并支持运行时按 `RenderConfig` 动态选择与热切换。

本子系统只依赖 `zorb.core` 与 `zorb.ui`，不依赖具体平台（Web / Desktop / Mobile / Server）或 HTML 等目标格式。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.render](zorb.render/zorb.render.z42.toml) | `Zorb.Render` | `IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`GraphicsRenderBackend`、`HeadlessRenderBackend` |

## 如何测试验证

```sh
z42 test src/render/zorb.render
```

## 关联文档

- [数据与渲染分离架构](../../docs/internals/src/rendering-architecture.md)
- [架构与组织规范](../../docs/agent/rules/architecture.md)
