# `@rexeus/typeweaver`

The TypeWeaver CLI. It reads one API spec written in TypeScript and Zod and generates types,
validators, clients, server routers, and OpenAPI documents from it.

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
```

To start from a complete Todo project instead:

```bash
pnpm dlx @rexeus/typeweaver init --target ./todo-api
```

<!-- docs-example: init-workflow -->

[`@rexeus/typeweaver-core`](../core/README.md) shows how to write a spec.

## Configuration

Create `typeweaver.config.mjs` (`.js` and `.cjs` work too):

```js
export default {
  input: "./api/spec/index.ts",
  output: "./api/generated",
  plugins: ["clients", "server", ["openapi", { target: "3.1.2" }]],
};
```

<!-- docs-example: generation-cli-config -->

```bash
pnpm typeweaver generate --config ./typeweaver.config.mjs
```

| Key       | Meaning                                   | Default              |
| --------- | ----------------------------------------- | -------------------- |
| `input`   | Spec entrypoint                           | required             |
| `output`  | Directory for generated files             | required to generate |
| `plugins` | Plugin names or `[name, options]` tuples  | `types` only         |
| `format`  | Format the output with oxfmt if installed | `true`               |
| `clean`   | Remove stale generated files              | `true`               |

Each key also exists as a flag, for example `--plugins clients,server` or `--no-clean`. Flags win
over the config file.

## Commands

- `init --target <dir>` creates the Todo project.
- `validate` checks the spec and every selected plugin without writing. `--strict` also fails on
  warnings, `--json` prints a report.
- `generate` validates and writes the output. `--check` writes nothing and exits `1` if the output
  on disk is out of date; use it in CI.
- `doctor` checks runtime, config, plugins, and output directory. `--deep` also validates the spec.
- `add plugin --name <name> --target <dir>` creates a project for
  [your own plugin](../gen/README.md).

<!-- docs-example: validate-workflow -->
<!-- docs-example: generate-check-workflow -->
<!-- docs-example: doctor-workflow -->

## Plugins

These ship with the CLI: `types` (always on), [`clients`](../clients/README.md),
[`command`](../command/README.md), [`server`](../server/README.md), [`hono`](../hono/README.md),
[`effect`](../effect/README.md), [`openapi`](../openapi/README.md), and
[`aws-cdk`](../aws-cdk/README.md).

## Good to know

- Do not run `generate` concurrently with a CLI version before 0.13 on the same output directory.
  The lock moved to the system temp directory, so the two do not see each other.
- The CLI brings its own Effect 3. In an Effect 4 project it can generate every plugin except
  `effect`; this is tested only with `effect@4.0.0-rc.115`.
- Importing `@rexeus/typeweaver` starts nothing. It exports `Generator`, `effectRuntime`, and Zod
  schemas for the JSON reports.

## License

Apache 2.0
