/**
 * mowen-wasm: Markdown → NoteAtom JSON converter.
 * Usage:
 *   import { MowenParser } from './mowen.js';
 *   const parser = await MowenParser.load('./mowen.wasm');
 *   const noteAtoms = parser.markdownToJson('# Hello\n\nWorld');
 */

export class MowenParser {
  constructor(instance) {
    this._exports = instance.exports;
  }

  static async load(wasmPath) {
    const response = await fetch(wasmPath);
    const bytes = await response.arrayBuffer();
    return MowenParser.loadFromBytes(bytes);
  }

  static async loadFromBytes(bytes) {
    const { instance } = await WebAssembly.instantiate(bytes, {});
    return new MowenParser(instance);
  }

  /**
   * Convert Markdown string to NoteAtom JSON array.
   * @param {string} markdown
   * @returns {Array} NoteAtom array
   */
  markdownToJson(markdown) {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const encoded = encoder.encode(markdown);

    const inputPtr = this._exports.alloc(encoded.length);
    if (!inputPtr) throw new Error('WASM allocation failed');

    const memory = new Uint8Array(this._exports.memory.buffer);
    memory.set(encoded, inputPtr);

    const resultPtr = this._exports.markdown_to_json(inputPtr, encoded.length);
    this._exports.free(inputPtr, encoded.length);

    if (!resultPtr) throw new Error('Markdown conversion failed');

    const view = new DataView(this._exports.memory.buffer);
    const jsonLen = view.getUint32(resultPtr, true);
    const jsonBytes = new Uint8Array(this._exports.memory.buffer, resultPtr + 4, jsonLen);
    const json = decoder.decode(jsonBytes.slice());

    this._exports.free(resultPtr, jsonLen + 4);

    return JSON.parse(json);
  }
}
