# src/window/

## 职责

跨平台窗口管理、输入事件与消息事件循环抽象层（`Zorb.Window`），**只依赖 `zorb.core`**，零 UI、零渲染、零应用层依赖：

- **窗口抽象**：`WindowId`、`WindowDescriptor`、`WindowState`、`WindowBounds`、`SafeAreaInsets`、`IWindow`、`IWindowManager`（桌面多窗口、移动端单主表面 + 安全区、浏览器标签页视口统一建模）
- **消息与输入事件**：`WindowMessageKind`、`WindowMessage`、`PointerButton`、`PointerInput`、`KeyInput`、`WheelInput`
- **事件循环**：`IEventLoop`（消息泵、异步投递 `Post`、生命周期退出）与确定性内存实现 `InMemoryWindow` / `InMemoryWindowManager` / `InMemoryEventLoop`

## 功能索引

| 包 | 命名空间 | 核心接口 |
|---|---|---|
| [zorb.window](zorb.window/zorb.window.z42.toml) | `Zorb.Window` | `IWindow`、`IWindowManager`、`IEventLoop`、`WindowMessage`、`PointerInput`、`KeyInput`、`WheelInput` |

## 如何测试验证

```sh
z42 test src/window/zorb.window
```
