# Mowen Extension UI 规范

## 设计原则

- 简洁克制，不堆功能
- 一屏看完，不需要滚动（popup）
- 操作路径短：打开 → 操作 → 完成

## 尺寸

| 页面 | 宽度 | 高度 |
|------|------|------|
| Popup | 500px | 自适应，不超过 500px |
| Options | 400px | 自适应 |

## 配色

| 用途 | 色值 | 说明 |
|------|------|------|
| 主色 | `#1a73e8` | 按钮、链接、强调 |
| 主色 hover | `#1557b0` | 按钮悬停 |
| 成功背景 | `#e6f4ea` | 状态提示 |
| 成功文字 | `#1e7e34` | |
| 错误背景 | `#fce8e6` | |
| 错误文字 | `#c5221f` | |
| 信息背景 | `#e8f0fe` | |
| 信息文字 | `#1a73e8` | |
| 正文 | `#333` | |
| 辅助文字 | `#666` | hint、标签说明 |
| 弱文字 | `#999` | footer |
| 边框 | `#ddd` | 输入框、分割线 |
| 代码背景 | `#f5f5f5` | 代码块 |

## 字体

| 用途 | 大小 | 字重 |
|------|------|------|
| 标题（h3） | 16px | bold（浏览器默认） |
| 正文 | 14px | normal |
| 标签/label | 13px | 600 |
| 辅助文字 | 12-13px | normal |
| 代码/编辑器 | 13px | normal, monospace |
| 字体族 | `system-ui` | 跟随系统 |

## 圆角

| 元素 | 圆角 |
|------|------|
| 按钮 | 6px |
| 输入框 | 4px（默认） |
| 状态提示 | 4px |
| 预览区域 | 4px |
| 图片 | 4px |

## 间距

- 页面内边距：16-20px
- 元素间距：8-12px
- 输入框内边距：6-8px
- 按钮内边距：10px 纵向

## 组件规范

### 按钮

```css
/* 主按钮 */
background: #1a73e8;
color: white;
border: none;
border-radius: 6px;
padding: 10px;
font-size: 15px;
width: 100%;          /* popup 内全宽 */
cursor: pointer;

/* 悬停 */
background: #1557b0;

/* 禁用 */
background: #ccc;
cursor: not-allowed;
```

### 输入框

```css
width: 100%;
padding: 6-8px;
box-sizing: border-box;
margin: 4px 0 8px;
```

### 状态提示

```css
padding: 8px;
margin: 8px 0;
border-radius: 4px;
font-size: 13px;
/* 默认隐藏，通过 JS 添加 success/error/info 类显示 */
```

### Footer

```css
margin-top: 12px;
font-size: 12px;
color: #999;
text-align: center;
/* 链接用主色 #1a73e8，无下划线 */
```

## 布局结构

```
┌──────────────────────────────┐
│ 📝 标题                      │  h3, margin: 0 0 12px
├──────────────────────────────┤
│ 状态提示（默认隐藏）          │  .status
├──────────────────────────────┤
│                              │
│ 主功能区域                    │  编辑器/表单
│                              │
├──────────────────────────────┤
│ 辅助输入（标签、选项等）      │
├──────────────────────────────┤
│ [ 主操作按钮 ]               │  全宽蓝色按钮
├──────────────────────────────┤
│ ⚙️ 设置  |  GitHub           │  footer 链接
└──────────────────────────────┘
```

## 参考风格

整体风格参考 Google 系产品（简洁、留白、蓝色主调），类似：
- Notion Web Clipper（极简 popup）
- Google Keep 扩展（卡片式）
- Raindrop.io（干净的表单布局）

## 给 AI 的提示模板

修改 UI 时，复制以下内容给 AI：

> 请参考项目中的 STYLE_GUIDE.md 规范来实现/修改 UI。
> 保持现有的配色方案（主色 #1a73e8）、字体大小（14px 正文）、圆角（按钮 6px）不变。
> popup 宽度 500px，使用 system-ui 字体。
