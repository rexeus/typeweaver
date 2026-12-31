# `@rexeus/typeweaver-server`

The TypeWeaver plugin that generates a server on plain Fetch `Request` and `Response`: routers,
typed handlers, validation, and middleware. If your application uses Hono, take
[`hono`](../hono/README.md) instead. The plugin ships with [`@rexeus/typeweaver`](../cli/README.md):

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated --plugins server
```

```ts
import { createServer } from "node:http";
import {
  createGetTodoSuccessResponse,
  nodeAdapter,
  TodoRouter,
  TypeweaverApp,
  type ServerTodoApiHandler,
} from "./api/generated/index.js";

const requestHandlers: ServerTodoApiHandler = {
  handleGetTodoRequest: async request =>
    createGetTodoSuccessResponse({
      body: { id: request.param.todoId, title: "Write a spec" },
    }),
};

const app = new TypeweaverApp().route("/api", new TodoRouter({ requestHandlers }));

createServer(nodeAdapter(app)).listen(3000);
```

<!-- docs-example: fetch-server-handler -->

`app.fetch` is a Fetch handler, so on Bun and Deno you pass it to `Bun.serve` or `Deno.serve`.

## Options

`TypeweaverApp` takes `maxBodySize` (default 1 MiB, answers 413 above it) and `onError` (default
`console.error`). Routers take these options, all `true` by default:

| Option                           | Meaning                                                   |
| -------------------------------- | --------------------------------------------------------- |
| `validateRequests`               | Validate requests; `false` gives handlers the raw request |
| `validateResponses`              | Validate responses and remove undeclared fields           |
| `handleRequestValidationErrors`  | Answer 400, or a function that builds your own response   |
| `handleResponseValidationErrors` | Answer 500, or a function                                 |
| `handleHttpResponseErrors`       | Send a declared response that a handler throws            |
| `handleUnknownErrors`            | Answer 500 without details, or a function                 |

## Middleware

```ts
const user = defineMiddleware<{ userId: string }>(async (context, next) =>
  next({ userId: await authenticate(context.request) })
);

const app = new TypeweaverApp()
  .use(except(["/health"], logger()))
  .use(user)
  .route(new TodoRouter({ requestHandlers }));
```

Handlers read the state with `context.state.get("userId")`. A middleware that needs state which
nothing provides is a compile error. Built in are `cors`, `basicAuth`, `bearerAuth`, `logger`,
`secureHeaders`, `requestId`, `poweredBy`, and `scoped` and `except` to limit a middleware to paths.
`scoped` and `except` do not accept middleware that provides state.

Security in the spec is not enforced. Add an authentication middleware yourself.

## License

Apache 2.0
