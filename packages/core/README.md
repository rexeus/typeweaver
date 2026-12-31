# `@rexeus/typeweaver-core`

The API for writing a TypeWeaver spec, plus the HTTP types that generated code imports. Generation
itself is done by [`@rexeus/typeweaver`](../cli/README.md).

```bash
pnpm add @rexeus/typeweaver-core zod
```

## Write a spec

```ts
import {
  defineOperation,
  defineResponse,
  defineSpec,
  HttpMethod,
  HttpStatusCode,
} from "@rexeus/typeweaver-core";
import { z } from "zod";

const GetTodoSuccess = defineResponse({
  name: "GetTodoSuccess",
  statusCode: HttpStatusCode.OK,
  description: "The todo was found",
  body: z.object({ id: z.uuid(), title: z.string() }),
});

const GetTodo = defineOperation({
  operationId: "getTodo",
  method: HttpMethod.GET,
  path: "/todos/:todoId",
  summary: "Get a todo",
  request: { param: z.object({ todoId: z.uuid() }) },
  responses: [GetTodoSuccess],
});

export const spec = defineSpec({
  metadata: { title: "Todo API", version: "1.0.0" },
  resources: { todo: { operations: [GetTodo] } },
});
```

- Every `:placeholder` in `path` needs a key in `request.param`. `header`, `query`, and `body` are
  optional.
- Response names and operation ids are unique across the spec. Use camelCase for operation ids and
  resource names.
- `defineDerivedResponse(parent, { ... })` extends a response and merges object bodies.

<!-- docs-example: core-response-derivation -->

## Request values are text

Path, query, and header values arrive as strings, so their schemas must accept strings. Use
`z.coerce.number()` for numbers and `z.stringbool()` for booleans; `z.coerce.boolean()` turns
`"false"` into `true`. For undeclared query or header keys use `z.record(...)`. Loose objects,
`z.preprocess`, and fields without a scalar or scalar-array output are rejected by
`defineOperation`.

`IRawHttpRequest` is a request before validation, with an `unknown` body. `IHttpRequest` is one
after validation.

## Security

```ts
defineSpec({
  // metadata and resources
  securitySchemes: [{ name: "bearerAuth", kind: "http", scheme: "bearer" }],
  security: [{ bearerAuth: [] }],
});
```

<!-- docs-example: metadata-security-contract -->

Schemes in one object are all required; array entries are alternatives. Resources and operations
inherit the requirement, replace it with their own `security`, or become public with `security: []`.
This only describes the API. Your server has to enforce it.

## License

Apache 2.0
