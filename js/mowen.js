/**
 * mowen-wasm: Markdown → NoteAtom JSON converter.
 * Usage:
 *   import { MowenParser } from './mowen.js';
 *   const parser = await MowenParser.load('./mowen.wasm');
 *   const noteAtoms = parser.markdownToJson('# Hello\n\nWorld');
 */

export class MowenParser {
  constructor(instance) {
    this._instance = instance;
    this._exports = instance.exports;
  }

  static async load(wasmPath) {
    const response = await fetch(wasmPath);
    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {
      env: { memory: new WebAssembly.Memory({ initial: 256 }) },
    });
    return new MowenParser(instance);
  }

  static async loadFromBytes(bytes) {
    const { instance } = await WebAssembly.instantiate(bytes, {
      env: { memory: new WebAssembly.Memory({ initial: 256 }) },
    });
    return new MowenParser(instance);
  }

  /**
   * Convert Markdown string to NoteAtom JSON array.
   * @param {string} markdown - Markdown content
   * @returns {Array} NoteAtom array
   */
  markdownToJson(markdown) {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const encoded = encoder.encode(markdown);

    // Allocate input buffer in WASM memory
    const inputPtr = this._exports.alloc(encoded.length);
    if (!inputPtr) throw new Error('WASM allocation failed');

    // Copy markdown into WASM memory
    const memory = new Uint8Array(this._exports.memory.buffer);
    memory.set(encoded, inputPtr);

    // Call conversion
    const resultPtr = this._exports.markdown_to_json(inputPtr, encoded.length);
    this._exports.free(inputPtr, encoded.length);

    if (!resultPtr) throw new Error('Markdown conversion failed');

    // Read result: first 4 bytes = JSON length (little-endian)
    const view = new DataView(this._exports.memory.buffer);
    const jsonLen = view.getUint32(resultPtr, true);
    const jsonBytes = new Uint8Array(this._exports.memory.buffer, resultPtr + 4, jsonLen);
    const json = decoder.decode(jsonBytes);

    // Free result
    this._exports.free(resultPtr, jsonLen + 4);

    return JSON.parse(json);
  }
}
