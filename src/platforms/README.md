# src/platforms/

## 职责

目标平台适配层与原生宿主桥接：把 `zorb.ui` 的平台无关界面树与 `zorb.core` / `zorb.rpc` 能力映射到 Web、Desktop 与 Mobile 宿主。各平台包彼此物理隔离，不互相依赖。

## 功能索引

| 包 | 命名空间 | 目标平台 | 职责 |
|---|---|---|---|
| [zorb.web](zorb.web/zorb.web.z42.toml) | `Zorb.Web` | Browser / WASM | DOM / Canvas 渲染器、浏览器事件桥接、SSR Hydration |
| [zorb.desktop](zorb.desktop/zorb.desktop.z42.toml) | `Zorb.Desktop` | macOS / Windows / Linux | 原生窗口管理、桌面渲染宿主、系统托盘与文件对话框等能力 |
| [zorb.mobile](zorb.mobile/zorb.mobile.z42.toml) | `Zorb.Mobile` | iOS / Android | 移动端生命周期、原生视图/渲染桥接与设备能力适配 |

## 如何测试验证

```sh
z42 build --workspace
```

## 关联文档

- [架构与组织规范](../../docs/agent/rules/architecture.md)
- [实现内幕](../../docs/internals/src/README.md)
