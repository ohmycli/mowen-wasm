/// mowen-wasm: Markdown → NoteAtom JSON converter for browser extensions.
const std = @import("std");
const mowen = @import("mowen-parser");

const wasm_alloc = std.heap.wasm_allocator;

/// Allocate memory from WASM linear memory (called by JS to pass strings in).
export fn alloc(len: usize) ?[*]u8 {
    const slice = wasm_alloc.alloc(u8, len) catch return null;
    return slice.ptr;
}

/// Free memory (called by JS after reading results).
export fn free(ptr: [*]u8, len: usize) void {
    wasm_alloc.free(ptr[0..len]);
}

/// Convert Markdown to NoteAtom JSON.
/// Returns pointer to result: first 4 bytes = JSON length (LE), then JSON bytes.
/// Caller must free with free(ptr, len + 4).
export fn markdown_to_json(input_ptr: [*]const u8, input_len: usize) ?[*]u8 {
    return convert(input_ptr[0..input_len]) catch null;
}

fn passthroughResolve(_: *anyopaque, source: []const u8, _: []const u8) anyerror![]const u8 {
    return wasm_alloc.dupe(u8, source);
}

fn convert(markdown: []const u8) !?[*]u8 {
    // Arena for all intermediate allocations — one deinit frees everything.
    var arena = std.heap.ArenaAllocator.init(wasm_alloc);
    defer arena.deinit();
    const a = arena.allocator();

    const tokens = try mowen.tokenize(a, markdown);
    const resolver = mowen.ImageResolver{
        .ctx = undefined,
        .resolve = &passthroughResolve,
    };
    const atoms = try mowen.tokensToNoteAtomsWithResolver(a, tokens, resolver);

    // Serialize to JSON
    var buf: std.ArrayListUnmanaged(u8) = .empty;
    try buf.appendSlice(a, "[");
    for (atoms, 0..) |atom, i| {
        if (i > 0) try buf.appendSlice(a, ",");
        try buf.print(a, "{f}", .{std.json.fmt(atom, .{})});
    }
    try buf.appendSlice(a, "]");

    // Copy result to wasm_allocator (survives arena.deinit)
    const json_len: u32 = @intCast(buf.items.len);
    const result = try wasm_alloc.alloc(u8, buf.items.len + 4);
    result[0] = @truncate(json_len);
    result[1] = @truncate(json_len >> 8);
    result[2] = @truncate(json_len >> 16);
    result[3] = @truncate(json_len >> 24);
    @memcpy(result[4..][0..buf.items.len], buf.items);

    return result.ptr;
}
