# `@rexeus/typeweaver-zod-to-ts`

Converts Zod 4 schemas into TypeScript types for code generators. TypeWeaver uses it, but it works
on its own.

```bash
pnpm add @rexeus/typeweaver-zod-to-ts zod
```

```ts
import { fromZod, print } from "@rexeus/typeweaver-zod-to-ts";
import { z } from "zod";

const node = fromZod(z.object({ id: z.uuid(), age: z.number().optional() }));

console.log(print(node));
```

<!-- docs-example: zod-to-ts -->

`fromZod()` returns a TypeScript `TypeNode` that you can combine with others. `print()` turns it
into source text.

`z.lazy()`, `z.templateLiteral()`, `z.custom()`, and `z.transform()` have no type that can be read
from the schema. They throw `UnsupportedZodTypeError` with `code`, `schemaKind`, and `reason`. A
pipe works if its output schema does. A schema kind that the package does not know becomes
`unknown`.

## License

Apache 2.0
