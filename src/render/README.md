# src/render/

## 职责

渲染抽象与各具体渲染后端实现层，**全部零 `zorb.app` 依赖**，只依赖 `zorb.core` 与 `zorb.ui`：

- `zorb.render`：渲染抽象核心（`RenderMode`、`RenderConfig`、`IRenderBackend`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`UiHost`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`GraphicsRenderBackend`、`HeadlessRenderBackend`）。
- `zorb.render.html`：HTML 渲染后端与文档/SSG 导出（`IHtmlRenderer`、`HtmlRenderBackend`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`StaticSiteExporter`）。
- `zorb.render.dom`：结构化 DOM 增量渲染后端（`IDomBridge`、`InMemoryDomBridge`、`DomRenderBackend`）。
- `zorb.render.canvas`：Canvas2D 图形渲染后端（`ICanvas2DBridge`、`InMemoryCanvas2DBridge`、`CanvasGraphicsContext`、`CanvasRenderBackend`）。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.render](zorb.render/zorb.render.z42.toml) | `Zorb.Render` | 渲染配置、后端注册、统一图形管线与 `UiHost` |
| [zorb.render.html](zorb.render.html/zorb.render.html.z42.toml) | `Zorb.Render.Html` | HTML SSR/SSG 渲染后端、`HtmlDocument` 与静态站导出器 |
| [zorb.render.dom](zorb.render.dom/zorb.render.dom.z42.toml) | `Zorb.Render.Dom` | 结构化 DOM 增量 Patch 渲染后端 |
| [zorb.render.canvas](zorb.render.canvas/zorb.render.canvas.z42.toml) | `Zorb.Render.Canvas` | Canvas2D 图形绘制渲染后端 |

## 如何测试验证

```sh
z42 test src/render/zorb.render
z42 test src/render/zorb.render.html
z42 test src/render/zorb.render.dom
z42 test src/render/zorb.render.canvas
```
