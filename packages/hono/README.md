# `@rexeus/typeweaver-hono`

The TypeWeaver plugin that generates [Hono](https://hono.dev) routers with typed handlers and
validation. It ships with [`@rexeus/typeweaver`](../cli/README.md); your application needs Hono
`>=4.11.0 <5`:

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core hono zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated --plugins hono
```

```ts
import { Hono } from "hono";
import {
  createGetTodoSuccessResponse,
  TodoHono,
  type HonoTodoApiHandler,
} from "./api/generated/index.js";

const requestHandlers: HonoTodoApiHandler = {
  handleGetTodoRequest: async (request, context) =>
    createGetTodoSuccessResponse({
      body: { id: request.param.todoId, title: "Write a spec" },
    }),
};

const app = new Hono();
app.route("/", new TodoHono({ requestHandlers }));

export default app;
```

<!-- docs-example: hono-handler -->

`context` is the Hono context.

## Options

All are `true` by default. The `handle*` options also take a function that builds your own response.

| Option                           | Meaning                                                   |
| -------------------------------- | --------------------------------------------------------- |
| `validateRequests`               | Validate requests; `false` gives handlers the raw request |
| `validateResponses`              | Validate responses and remove undeclared fields           |
| `handleRequestValidationErrors`  | Answer 400                                                |
| `handleBodyParseErrors`          | Answer 400 for a malformed body                           |
| `handleResponseValidationErrors` | Answer 500                                                |
| `handleHttpResponseErrors`       | Send a declared response that a handler throws            |
| `handleUnknownErrors`            | Answer 500; `false` passes the error to `app.onError`     |

Hono options such as `strict` go into the same object.

A path parameter must fill a whole segment: `/files/:id.:format` is rejected. Security in the spec
is not enforced; use a Hono middleware.

## License

Apache 2.0
