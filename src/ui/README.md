# src/ui/

## 职责

纯声明式 UI 数据模型子系统（`Zorb.UI`），只依赖 `zorb.core`，**零渲染后端依赖、零平台宿主依赖、零 HTML 依赖**：

- `UiNode` / `UiNodeKind` / `Ui` 工厂函数：描述界面结构与语义节点
- `UiStyle` / `Color` / `EdgeInsets` / `Rect`：平台无关布局与样式数据
- `VectorGraphic` / `VectorShape`：平台无关矢量图标数据
- `IComponent` / `IBuildContext` / `UiEvent` / `UiPatch` / `IUiDiffer`：声明式组件与增量 diff 契约

## 功能索引

| 包 | 命名空间 | 核心契约 |
|---|---|---|
| [zorb.ui](zorb.ui/zorb.ui.z42.toml) | `Zorb.UI` | `UiNode`、`UiStyle`、`VectorGraphic`、`IComponent`、`IBuildContext`、`IUiDiffer` |

## 如何测试验证

```sh
z42 test src/ui/zorb.ui
```
