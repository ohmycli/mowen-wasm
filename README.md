[中文](README_CN.md) | English

# mowen-wasm

Markdown → NoteAtom JSON converter as WebAssembly module. For browser extensions and web apps.

**25KB WASM binary. Zero dependencies. Instant parsing.**

## Quick Start

```bash
# Build WASM
zig build

# Output: zig-out/bin/mowen.wasm (25KB)
```

### In Browser

```javascript
import { MowenParser } from './mowen.js';

const parser = await MowenParser.load('./mowen.wasm');
const noteAtoms = parser.markdownToJson('# Hello\n\nWorld');
console.log(noteAtoms);
```

### In Browser Extension

```javascript
// background.js or content script
const wasmBytes = await fetch(chrome.runtime.getURL('mowen.wasm'));
const parser = await MowenParser.loadFromBytes(await wasmBytes.arrayBuffer());

const markdown = document.querySelector('textarea').value;
const atoms = parser.markdownToJson(markdown);

// Upload to Mowen via fetch()
await fetch('https://open.mowen.cn/api/open/api/v1/note/create', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer YOUR_API_KEY' },
  body: JSON.stringify({ atoms }),
});
```

## Architecture

```
Browser Extension
    ↓
mowen.wasm (25KB)     ← Markdown parsing + NoteAtom conversion
    ↓
JavaScript            ← fetch() for Mowen API + image upload
    ↓
Mowen Platform
```

Only the CPU-intensive parsing runs in WASM. Network I/O uses browser native APIs.

## Supported Markdown

- Headings (H1-H6)
- Paragraphs, bold, italic
- Links, images (`![alt](src)`)
- Code blocks
- Blockquotes
- Horizontal rules
- Ordered/unordered lists

## Development

```bash
zig build          # Build WASM
zig build test     # Run parser tests (native)
```

Test in browser: open `js/index.html` with a local HTTP server.

## Requirements

- Zig 0.16.0+

## License

MIT
