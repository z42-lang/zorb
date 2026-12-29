# src/render/

## 职责

渲染运行时与可插拔渲染管线子系统，包含两个分层包：
- `zorb.render`：完全平台无关与格式无关的渲染核心（`IRenderBackend`、`ITextRenderer`、`IUiHost`、`GraphicsRenderBackend`、`UiAppFeature`）。
- `zorb.html`：独立的 HTML 媒介渲染与 SSG/SSR 包（`HtmlSsrRenderBackend`、`HtmlDocument`、`MetaTag`、`StaticSiteExporter`），供 `site` 官网、`server` SSR 与 `web` 复用，不依赖浏览器 DOM/Canvas。

## 功能索引

| 包 | 命名空间 | 职责 |
|---|---|---|
| [zorb.render](zorb.render/zorb.render.z42.toml) | `Zorb.Render` | `IRenderBackend`、`IRenderPlatform`、`ITextRenderer`、`IRendererRegistry`、`IUiHost`、`UiApp`、`ILayoutEngine`、`ISceneBuilder`、`IGraphicsContext`、`GraphicsRenderBackend` |
| [zorb.html](zorb.html/zorb.html.z42.toml) | `Zorb.Html` | `IHtmlRenderer`、`HtmlSsrRenderBackend`、`IHtmlDocument`、`HtmlDocument`、`MetaTag`、`LinkTag`、`ScriptTag`、`IStaticSiteExporter`、`HtmlHost` |

## 如何测试验证

```sh
z42 test src/render/zorb.render
z42 test src/render/zorb.html
```

## 关联文档

- [数据与渲染分离架构](../../docs/internals/src/rendering-architecture.md)
- [架构与组织规范](../../docs/agent/rules/architecture.md)
