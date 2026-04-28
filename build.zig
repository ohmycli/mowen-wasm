const std = @import("std");

pub fn build(b: *std.Build) void {
    const parser_dep = b.dependency("mowen-parser", .{});
    const parser_module = parser_dep.module("mowen-parser");

    // WASM target
    const wasm = b.addExecutable(.{
        .name = "mowen",
        .root_module = b.createModule(.{
            .root_source_file = b.path("src/main.zig"),
            .target = b.resolveTargetQuery(.{
                .cpu_arch = .wasm32,
                .os_tag = .freestanding,
            }),
            .optimize = .ReleaseSmall,
            .imports = &.{
                .{ .name = "mowen-parser", .module = parser_module },
            },
        }),
    });
    wasm.entry = .disabled;
    wasm.root_module.export_symbol_names = &.{
        "alloc",
        "free",
        "markdown_to_json",
    };

    b.installArtifact(wasm);

    const release_dep = b.dependency("zig-release", .{});
    const zig_release = @import("zig-release");
    zig_release.addReleaseStep(b, release_dep, .{});
}
