---
"@rexeus/typeweaver": minor
"@rexeus/typeweaver-core": minor
"@rexeus/typeweaver-gen": minor
"@rexeus/typeweaver-types": minor
"@rexeus/typeweaver-clients": minor
"@rexeus/typeweaver-aws-cdk": minor
"@rexeus/typeweaver-hono": minor
"@rexeus/typeweaver-server": minor
"@rexeus/typeweaver-openapi": minor
"@rexeus/typeweaver-zod-to-ts": minor
---

Migrate the runtime, plugin API, and CLI to Effect.

The plugin API moves from class-based `BasePlugin` extension to V2 records returned by
`definePlugin(...)` and `definePluginWithLibCopy(...)`. Lifecycle stages return
`Effect<void, PluginExecutionError>` instead of `Promise<void> | void`. Error surfaces in the
Effect-enabled packages use `Data.TaggedError`, including lifecycle failures
(`PluginExecutionError`) and construction-time misconfiguration (`PluginConfigError`). The CLI is
built on `@effect/cli`, with concise error formatting that preserves every failure and defect in
composite causes, plus structured log lines. The
`GeneratorContext` additionally exposes an Effect-native surface (`writeFileEffect`,
`renderTemplateEffect`, `addGeneratedFileEffect`) with the same path-safety and atomic-write
guarantees, routed through `@effect/platform`'s `FileSystem` service.

Generator recovery now keeps publication and cleanup boundaries consistent under defects and Fiber
interruption. Spec bundles are written to a scoped staging directory and renamed into place only
after Rolldown settles successfully. Because Rolldown does not expose cancellation, an interrupted
bundle waits for that Promise to settle before releasing its scope and output lock. Generated-file
replacement and tracking form one commit, so a cleanup failure cannot leave a published but
untracked file.

Error payloads that represent multiple failure modes are now discriminated:
`PluginDependencyError.issue` distinguishes a missing dependency from a structured dependency-cycle
path, and `UnsafeCleanTargetError.details` carries only the fields required by its reason. The
generator's `GenerateFailure` type is derived from the actual Effect error channel so cleanup
failures cannot silently drift out of the public contract.

Expected formatter and filesystem failures now stay on Effect's typed error channel. Formatter
module loading, formatting, output traversal, clean-target inspection, output-lock I/O, and
generated-path probes expose dedicated tagged errors; unexpected programming failures remain
defects. The test-only in-memory filesystem follows the same missing-path, parent-directory,
rename, realpath, directory-listing, and scoped-temp semantics as the Node filesystem layer.

CLI option resolution now preserves custom top-level configuration keys when forwarding the final
configuration to plugin contexts.

Programmatic extension APIs with long positional argument lists now use named options objects.
Construct `NetworkError` with `new NetworkError(message, { code, method, url, cause })`. Custom
`TypeweaverRouter` subclasses pass one exported `TypeweaverRouteOptions` object to `route`, and
custom `TypeweaverHono` subclasses pass one exported `TypeweaverHonoRequestOptions` object to
`handleRequest`.

The spec authoring API (`defineSpec`, `defineOperation`, `defineResponse`) is unchanged. Existing
specs that use supported Zod schemas keep working byte-for-byte.

- Effect-native plugin packages and `@rexeus/typeweaver-gen` now expose
  `peerDependencies.effect: ">=3.22.0 <4"`. The 3.22 lower bound matches the current `@effect/*`
  runtime family; 3.21.2 would install a second nominally incompatible Effect identity. Plugin
  authors must install one Effect 3 version satisfying that range.

- `@rexeus/typeweaver-core`'s `DuplicateResponseNameError` stays a plain `Error` (the authoring
  package carries no effect dependency) and now exposes the offending `responseName`.
  `@rexeus/typeweaver-gen` wraps it at the normalization boundary into a tagged
  `DuplicateResponseNameError`, so the `NormalizationError` union is fully `catchTag`-addressable.

What else changes for plugin authors and programmatic users:

- `TypeweaverPlugin`, `createPluginRegistry`, and `legacyAdapter` are removed, and
  `createPluginContextBuilder` is no longer exported. The generator's service layer composes them.
- `Generator` is an Effect service instead of an imperative class. `MainLayer` requires a
  `FileSystem` from `@effect/platform`.
- The incomplete `GenerationError` type is removed; use `GenerateFailure`.
- A failing `finalize` hook logs a warning and no longer fails the run. Move work that must succeed
  to `generate`.
- The check that rejects an unsafe output directory also runs with `--no-clean`.
- The CLI writes warnings and errors to stderr.
