# `@rexeus/typeweaver-types`

The TypeWeaver plugin that generates request and response types, response factories, and Zod
validators. It always runs, so you do not select it. Install
[`@rexeus/typeweaver`](../cli/README.md), which includes it:

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated
```

For an operation `getTodo` you get `IGetTodoRequest`, the union `GetTodoResponse`,
`GetTodoRequestValidator`, `GetTodoResponseValidator`, and a factory such as
`createGetTodoSuccessResponse` per response.

```ts
import { HttpMethod } from "@rexeus/typeweaver-core";
import { GetTodoRequestValidator } from "./api/generated/index.js";

const result = new GetTodoRequestValidator().safeValidate({
  method: HttpMethod.GET,
  path: "/todos/846a8c8d-28dc-4b66-ae6c-8d1c551430b2",
  param: { todoId: "846a8c8d-28dc-4b66-ae6c-8d1c551430b2" },
});

if (result.isValid) {
  console.log(result.data.param.todoId);
} else {
  console.error(result.error);
}
```

<!-- docs-example: types-surface -->

`validate()` does the same but throws `RequestValidationError`. Validators match header names
without regard to case, reject repeated query values for a scalar field, and remove unknown object
keys unless the schema is strict.

## License

Apache 2.0
