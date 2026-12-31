# `@rexeus/typeweaver-zod-to-json-schema`

Converts Zod 4 schemas into JSON Schema Draft 2020-12 and reports what JSON Schema cannot express.
TypeWeaver uses it, but it works on its own.

```bash
pnpm add @rexeus/typeweaver-zod-to-json-schema zod
```

```ts
import { fromZod } from "@rexeus/typeweaver-zod-to-json-schema";
import { z } from "zod";

const { schema, warnings } = fromZod(z.object({ id: z.uuid(), name: z.string().optional() }));

if (warnings.length > 0) {
  throw new Error(warnings.map(warning => `${warning.path}: ${warning.message}`).join("\n"));
}
```

<!-- docs-example: zod-to-json-schema -->

`fromZod()` does not throw. Where it has to broaden the schema, it adds a warning:

| Code                 | Meaning                                   |
| -------------------- | ----------------------------------------- |
| `unsupported-schema` | The schema has no exact JSON Schema form  |
| `unsupported-check`  | A check is lost                           |
| `conversion-error`   | The conversion failed; the schema is `{}` |

`path` is a JSON Pointer into the result. `schemaType` is only a hint; build on `code` and `path`.
The result has no `$schema` field, so you can embed it.

## License

Apache 2.0
