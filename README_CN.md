中文 | [English](README.md)

# mowen-wasm

Markdown → NoteAtom JSON 转换器的 WebAssembly 版本。供浏览器插件和 Web 应用使用。

**25KB WASM 二进制。零依赖。即时解析。**

## 快速开始

```bash
# 编译 WASM
zig build

# 输出: zig-out/bin/mowen.wasm (25KB)
```

### 在浏览器中使用

```javascript
import { MowenParser } from './mowen.js';

const parser = await MowenParser.load('./mowen.wasm');
const noteAtoms = parser.markdownToJson('# Hello\n\nWorld');
console.log(noteAtoms);
```

### 在浏览器插件中使用

```javascript
// background.js 或 content script
const wasmBytes = await fetch(chrome.runtime.getURL('mowen.wasm'));
const parser = await MowenParser.loadFromBytes(await wasmBytes.arrayBuffer());

const markdown = document.querySelector('textarea').value;
const atoms = parser.markdownToJson(markdown);

// 通过 fetch() 上传到墨问
await fetch('https://open.mowen.cn/api/open/api/v1/note/create', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer YOUR_API_KEY' },
  body: JSON.stringify({ atoms }),
});
```

## 架构

```
浏览器插件
    ↓
mowen.wasm (25KB)     ← Markdown 解析 + NoteAtom 转换
    ↓
JavaScript            ← fetch() 调墨问 API + 图片上传
    ↓
墨问平台
```

只有 CPU 密集的解析在 WASM 中运行，网络 I/O 使用浏览器原生 API。

## 支持的 Markdown 语法

- 标题（H1-H6）
- 段落、粗体、斜体
- 链接、图片（`![alt](src)`）
- 代码块
- 引用
- 分隔线
- 有序/无序列表

## 开发

```bash
zig build          # 编译 WASM
zig build test     # 运行解析器测试（native）
```

浏览器测试：用本地 HTTP 服务器打开 `js/index.html`。

## 要求

- Zig 0.16.0+

## License

MIT
