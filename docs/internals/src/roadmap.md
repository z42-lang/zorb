# zorb 演进路线与 z42 依赖清单

本文记录 `zorb` 的阶段性里程碑，以及需要同步回 `z42-lang/z42` 仓库迭代的语言机制与 SDK 能力。

## 里程碑 1：官网（z42-lang.github.io）与 Playground

### 1.1 官网（SSG / SSR 优先）
- 用 `zorb.ui` 声明式组件（`Ui.Heading` / `Ui.Link` / `Ui.Code` / `Ui.Column` / `Ui.Row` / `UiStyle`）替代手工拼接 HTML 字符串。
- 补齐 `zorb.ui` 路由与页面元信息契约（`IRouter`、`PageDocument`、`StyleSheet` / CSS 抽取）。
- 通过 `zorb.render` 的 `ISsrRenderer`（`HtmlSsrRenderBackend`）输出静态站点（HTML + CSS + 可选 Hydration 引导脚本），直接接入 `z42 run` 生成 `docs/`。

### 1.2 Playground（Web 交互 + 动态切换 DOM / Canvas 渲染）
- 依托 `zorb.ui` + `zorb.render` + `zorb.web` 构建编辑器、示例切换、运行输出与渲染模式切换器（DOM ↔ Canvas2D）。
- 通过 `@z42/wasm` 的 `Z42VM`（`mountFile` / `evalIn` / `stdoutHandler` / `stderrHandler`）在浏览器端执行用户输入的 z42 代码。
- 通过 `IDomBridge` 与 `ICanvas2DBridge` 的浏览器实现把 `UiPatch` / `DrawCommand` 落到真实 DOM 与 `<canvas>`。

## 里程碑 2：全栈 RPC 与 Server

- 在 `zorb.rpc` 定义强类型服务契约、编解码与传输接口（`IRpcCodec`、`IRpcTransport`）。
- 在 `zorb.server` 基于 `z42.net`（HTTP / WebSocket / SSE）实现路由、中间件、SSR 托管与 RPC 派发。

## 里程碑 3：Desktop / Mobile 与平台类库交互导出绑定

- `zorb.desktop` / `zorb.mobile` 实现原生窗口、生命周期与 `IGraphicsContext`（Skia / WGPU / Metal / Vulkan）或原生控件后端。
- 平台类库交互与导出绑定机制与 `z42` 工具链协同演进。

---

## 需在 `z42` 仓库迭代的语言 / SDK 能力清单

在推进 `zorb` 抽象层与实测 `z42 0.9.0` 过程中，已识别出以下适合回 `z42-lang/z42` 仓库迭代的能力与修复项：

### A. 编译器 / 语言体验
1. **Lambda 捕获 `this` 与实例字段（运行期空引用缺陷）**：在实例方法/泛型方法内，lambda 直接捕获隐式 `this` 字段（如 `() => _onInvalidate()` 或 `() => Recompute()`）运行期会抛 `NullReferenceException`；目前需在方法内先赋给局部变量再捕获。
2. **跨包 `public const` 静态字段访问**：`public const string Current = "0.1.0"` 跨包访问报 `E0401: no static member`，目前以静态属性替代。
3. **`union` 进入跨包接口与泛型签名（`E0501`）**：`List<DrawCommand>` 与接口方法参数 `DispatchEvent(string, UiEvent)` 使用 `union` 时报 `E0501: union values in exported/interface/generic signatures require runtime type metadata`，目前以 `sealed class + enum` 替代。
4. **泛型方法参数经接口子类型推断**：`Computed<T>.DependOn<TDep>(IReadOnlySignal<TDep>)` 传入 `ISignal<int>` 时无法自动推断 `TDep = int`，目前需显式写 `.DependOn<int>(sig)`。
5. **接口方法默认参数调用**：经接口变量调用带默认参数的方法（如 `IPageDocument.RenderHtml(tree)` 省略 `ISsrRenderer? renderer = null`）时未自动补齐默认实参，运行期触发 `MissingSymbolException`（参数个数不匹配）。

### B. `@z42/wasm` 浏览器宿主互操作（Playground 实时 DOM / Canvas 渲染前置）
5. **WASM ↔ JS 双向宿主函数注册与字符串/字节流编组**：当前 `@z42/wasm` 的 `Z42VM.invoke` 仅支持 `null | boolean | number | bigint` 标量编组，尚无 JS 宿主函数回调注册与字符串/字节数组双向传递。为支撑 `zorb.web` 的真实 `BrowserDomBridge` / `BrowserCanvas2DBridge` 以及 Playground 编辑器事件回传，需在 `z42` 的 `workload/wasm` 补充宿主调用桥（例如按命令缓冲批处理传输 `UiPatch` / `DrawCommand` 与 DOM 事件）。
