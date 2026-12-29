# src/render/

## 职责

渲染抽象与两大正交渲染引擎层，**全部零 `zorb.app` 依赖**，只依赖 `zorb.core` 与 `zorb.ui`：

- `zorb.render`：纯渲染抽象核心（`RenderMode`、`RenderConfig`、`RendererCapabilities`、`IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`UiHost`、`HeadlessRenderBackend`）。
- `zorb.render.html`：统一 HTML / DOM 引擎（共享 `HtmlTagMapper`，包含 HTML SSR/SSG 后端 `HtmlRenderBackend`、实时增量 DOM 后端 `DomRenderBackend` / `IDomBridge`、`HtmlDocument`、`MetaTag`、`StaticSiteExporter`）。
- `zorb.render.graphics`：统一跨平台 GPU / 2D 图形渲染引擎（`GraphicsApiKind`、`DrawCommand`、`IGraphicsContext`、`InMemoryGraphicsContext`、`ILayoutEngine`、`ISceneBuilder`、`GraphicsRenderBackend`），Web（Canvas2D / WebGPU）、Desktop（Skia / WGPU）与 Mobile（Metal / Vulkan）共用同一套布局与场景管线，仅注入各自平台的图形 API 后端。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.render](zorb.render/zorb.render.z42.toml) | `Zorb.Render` | 渲染配置、后端注册、宿主抽象与无头测试后端 |
| [zorb.render.html](zorb.render.html/zorb.render.html.z42.toml) | `Zorb.Render.Html` | 统一 HTML SSR/SSG + 实时 DOM 渲染引擎与静态站导出器 |
| [zorb.render.graphics](zorb.render.graphics/zorb.render.graphics.z42.toml) | `Zorb.Render.Graphics` | 跨平台统一 GPU/2D 图形管线与 `IGraphicsContext` 抽象 |

## 如何测试验证

```sh
z42 test src/render/zorb.render
z42 test src/render/zorb.render.html
z42 test src/render/zorb.render.graphics
```
