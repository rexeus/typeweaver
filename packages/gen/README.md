# `@rexeus/typeweaver-gen`

The normalized API model and the plugin contract of TypeWeaver. You need it to write a plugin. To
generate code, install [`@rexeus/typeweaver`](../cli/README.md).

## Write a plugin

This creates a package with a plugin, tests, and an example spec:

```bash
pnpm dlx @rexeus/typeweaver add plugin --name hello --target ./typeweaver-plugin-hello
```

<!-- docs-example: plugin-scaffold -->

Or install the packages yourself. Plugins need Effect `>=3.22.0 <4` as a peer dependency; Effect 4
does not work.

```bash
pnpm add -D @rexeus/typeweaver-gen @rexeus/typeweaver-core effect zod
```

```ts
import { definePlugin, PluginExecutionError } from "@rexeus/typeweaver-gen";
import { Effect } from "effect";

export default definePlugin({
  name: "hello",
  generate: context =>
    Effect.try({
      try: () => {
        const names = context.normalizedSpec.resources.map(resource => resource.name);
        context.writeFile("hello.txt", names.join("\n"));
      },
      catch: cause => new PluginExecutionError({ pluginName: "hello", phase: "generate", cause }),
    }),
});
```

<!-- docs-example: minimal-plugin -->

Add the package name or a file path to `plugins` in the TypeWeaver config. A plugin with options
exports a synchronous function `(options) => Plugin` and throws `PluginConfigError` for bad options.

## Lifecycle

All hooks are optional and return an `Effect` that can fail with `PluginExecutionError`. An
exception you do not convert is a defect, not a plugin error. `depends: ["types"]` runs a plugin
after another one.

| Hook               | Use it to                                                                       |
| ------------------ | ------------------------------------------------------------------------------- |
| `validate`         | return issues with stable codes; it cannot write                                |
| `initialize`       | prepare state                                                                   |
| `collectResources` | change the normalized spec before anything is written                           |
| `generate`         | write files                                                                     |
| `finalize`         | clean up; a failure is only logged as a warning, so put required work elsewhere |

Write through `context.writeFile` or `context.writeFileEffect`. They reject paths outside the output
directory and track the file; direct filesystem writes do neither.

## Helpers

- `definePluginWithLibCopy` also copies a directory of runtime code into the output.
- `defineScopedPlugin` gives the hooks an Effect `Layer` that is acquired once per run and always
  released.
- `createPluginTestKit({ normalizedSpec })` runs a plugin in memory and returns its issues and
  files.

<!-- docs-example: plugin-test-kit -->

## License

Apache 2.0
