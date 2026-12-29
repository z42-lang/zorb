# zorb 演进路线与 z42 依赖清单

本文记录 `zorb` 的阶段性里程碑，以及需要同步回 `z42-lang/z42` 仓库迭代的语言机制与 SDK 能力。

## 里程碑 1：官网（z42-lang.github.io）与 Playground

### 1.1 官网（SSG / SSR 优先）— 已完成 `examples/z42-site` 原型并可导出完整静态站点
- 已通过 `src/ui/zorb.ui` 声明式语义组件（`Ui.Header` / `Ui.Nav` / `Ui.Main` / `Ui.Section` / `Ui.Footer` / `Ui.HeadingNodes` / `Ui.ParagraphNodes` / `Ui.CodeBlock` / `Ui.Icon(VectorGraphic)`）完整重建 `z42-lang.github.io` 首页，页面组件零 HTML 字符串拼接。
- 已将 HTML 渲染实现独立为 `src/render/zorb.render.html`（零 `zorb.app` 依赖）：`HtmlDocument`（`MetaTag`/`LinkTag`/`ScriptTag`、OG/Twitter、Favicon、SSG 净输出）、`HtmlRenderBackend` 与 `IStaticSiteExporter` / `StaticSiteExporter`——`site` 模板无需依赖 DOM/Canvas 或 Server。
- 已验证 `examples/z42-site` 纯 SSG 导出（`index.html` / `styles.css` / `script.js` / `.nojekyll`），同时 `examples/hello-zorb` 验证了 `WebApp` 下 `DomRenderBackend`（DOM）↔ `GraphicsRenderBackend`（Canvas2D/WebGPU）↔ `HtmlRenderBackend`（HTML SSR）的动态热切换。

### 1.2 Playground（Web 交互 + 动态切换 DOM / GPU 图形渲染）
- 依托 `zorb.ui` + `zorb.render.html` + `zorb.render.graphics` + `zorb.app.web` 构建编辑器、示例切换、运行输出与渲染模式切换器（DOM ↔ Canvas2D/WebGPU）。
- 通过 `@z42/wasm` 的 `Z42VM`（`mountFile` / `evalIn` / `stdoutHandler` / `stderrHandler`）在浏览器端执行用户输入的 z42 代码。
- 在 `src/platforms/web/` 实现 `IDomBridge` 与 `IGraphicsContext`（Canvas2D/WebGPU）的浏览器宿主桥，把 `UiPatch` / `DrawCommand` 落到真实 DOM 与 `<canvas>`。

## 里程碑 2：全栈 RPC 与 Server 应用

- 在 `zorb.rpc` 定义强类型服务契约、编解码与传输接口（`IRpcCodec`、`IRpcTransport`）。
- 在 `src/app/zorb.app.server` 将 Server 作为零 UI 依赖的统一 `IApp` 应用（`ServerApp` + `IHttpServerBridge`），并在 `src/platforms/server/` 对接 `z42.net`（HTTP / WebSocket / SSE）实现路由、中间件与 RPC 派发，需要 SSR 时再按需组合 `zorb.render.html`。

## 里程碑 3：Client（Desktop / Mobile）与平台类库交互导出绑定

- `src/app/zorb.app.client`（`DesktopApp` / `MobileApp`）复用 `zorb.render.graphics`，对接 `src/platforms/desktop/` 与 `src/platforms/mobile/` 原生窗口、生命周期与 `IGraphicsContext`（Skia / WGPU / Metal / Vulkan）。
- 平台类库交互与导出绑定机制与 `z42` 工具链协同演进。

---

## 需在 `z42` 仓库迭代的语言 / SDK 能力清单

在推进 `zorb` 抽象层与实测 `z42 0.9.0` 过程中，已识别并逐项回推至 `z42-lang/z42` 仓库的能力与修复项：

### A. 编译器 / 语言体验
1. **Lambda 捕获 `this` 与实例字段（运行期空引用缺陷）**：已在 `z42-lang/z42#3154` 修复并合入（`df1029b`）。
2. **泛型方法参数经接口子类型推断**：已在 `z42-lang/z42#3155` 修复并合入（`ee3afe0`）。
3. **接口方法默认参数调用**：已在 `z42-lang/z42#3158` 修复并合入（`11fb59d`）。
4. **跨包 `public const` 静态字段访问**：`docs/reference/src/language/const.md` 明确列为 Deferred（需 wire format bump），当前以静态属性替代。
5. **`union` 进入跨包接口与泛型签名（`E0501`）**：需运行期类型元数据，当前以 `sealed class + enum` 替代。

### B. `@z42/wasm` 浏览器宿主互操作（Playground 实时 DOM / Canvas 渲染前置）
6. **WASM ↔ JS 双向宿主函数注册与字符串/字节流编组**：当前 `@z42/wasm` 的 `Z42VM.invoke` 仅支持 `null | boolean | number | bigint` 标量编组，尚无 JS 宿主函数回调注册与字符串/字节数组双向传递。为支撑 `zorb.web` 的真实 `BrowserDomBridge` / `BrowserCanvas2DBridge` 以及 Playground 编辑器事件回传，需在 `z42` 的 `workload/wasm` 补充宿主调用桥（例如按命令缓冲批处理传输 `UiPatch` / `DrawCommand` 与 DOM 事件）。
