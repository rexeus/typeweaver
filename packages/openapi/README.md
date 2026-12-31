# `@rexeus/typeweaver-openapi`

The TypeWeaver plugin that writes an OpenAPI 3.1.2 or 3.2.0 document from your spec. It ships with
[`@rexeus/typeweaver`](../cli/README.md):

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
```

```js
// typeweaver.config.mjs
export default {
  input: "./api/spec/index.ts",
  output: "./api/generated",
  plugins: [["openapi", { servers: [{ url: "https://api.example.com" }] }]],
};
```

<!-- docs-example: openapi-options -->

```bash
pnpm typeweaver generate --config ./typeweaver.config.mjs
```

| Option       | Default                  | Meaning                                |
| ------------ | ------------------------ | -------------------------------------- |
| `target`     | `"3.1.2"`                | `"3.1.2"` or `"3.2.0"`                 |
| `servers`    | none                     | OpenAPI server entries                 |
| `outputPath` | `"openapi/openapi.json"` | File, relative to the output directory |

Title, version, description, tags, and security come from `defineSpec`, not from these options.

## Limits

Some Zod schemas, such as transforms and custom checks, have no exact JSON Schema form. The document
then contains a broader schema, and `typeweaver validate` reports a `TW-PLUGIN-OPENAPI-*` warning.
Run it with `--strict` to fail on such warnings. Several responses with the same status code are
merged into one entry with `anyOf`.

`buildOpenApiDocument(normalizedSpec, options)` builds the document in memory and returns it with
its warnings.

## License

Apache 2.0
