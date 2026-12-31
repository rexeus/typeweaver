# `@rexeus/typeweaver-command`

The TypeWeaver plugin that generates a Node.js command-line client for your API, with one subcommand
per operation. It ships with [`@rexeus/typeweaver`](../cli/README.md) and needs the `clients`
plugin:

```bash
pnpm add -D @rexeus/typeweaver typescript
pnpm add @rexeus/typeweaver-core zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated \
  --plugins clients,command
```

Compile the output with a NodeNext TypeScript config and run `command/cli.mjs`:

```bash
node ./dist/api/generated/command/cli.mjs get-todo \
  --base-url https://api.example.com \
  --path-todo-id 846a8c8d-28dc-4b66-ae6c-8d1c551430b2
```

<!-- docs-example: generated-command -->

## Flags

- `--base-url`, or the variable `TYPEWEAVER_BASE_URL`
- `--path-<field>`, `--query-<field>`, `--header-<field>`; repeat the flag for array values
- `--body`, `--body-file`, or `--body-stdin`; only one of them
- `--auth-<scheme>` for the security schemes in the spec, for example `--auth-bearer-auth "$TOKEN"`
- `--human` for readable output instead of JSON

## Exit codes

|  Code | Meaning                                    |
| ----: | ------------------------------------------ |
|   `0` | Success                                    |
|   `2` | Wrong usage or a malformed body            |
|   `3` | The request does not match the schema      |
|   `4` | The API answered with status 400 or higher |
|   `5` | Network failure                            |
|   `6` | Internal failure                           |
| `130` | Cancelled with Ctrl+C                      |

Path, query, and header schemas need named fields, because each field becomes a flag. Records are
rejected. An operation cannot be called `help`.

## License

Apache 2.0
