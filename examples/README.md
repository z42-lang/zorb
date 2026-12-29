# examples/

配套示例工程，展示 zorb 从最小入门到全栈跨端（Web / Desktop / Mobile / Server）的典型用法。

| 示例 | 说明 | 运行 |
|---|---|---|
| [hello-zorb](hello-zorb/) | `web` 示例：展示 `WebApp`、数据与渲染分离及 DOM ↔ Canvas2D ↔ HTML SSR 运行期热切换 | `z42 run examples/hello-zorb` |
| [z42-site](z42-site/) | `site` 示例：100%-z42 声明式官网静态导出（仅依赖 `zorb.render.html`，零 DOM/Canvas 运行时依赖） | `z42 run examples/z42-site` |
| [fullstack-todo](fullstack-todo/) | 全栈跨端待办示例（规划中：共享模型 + Server + Web / Desktop / Mobile） | 待接入 |
