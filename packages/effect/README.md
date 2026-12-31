# `@rexeus/typeweaver-effect`

The TypeWeaver plugin and runtime for writing the handlers of the [`server`](../server/README.md)
plugin with Effect. You do not need it for Promise handlers. It works with Effect `>=3.22.0 <4`, not
with Effect 4.

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core @rexeus/typeweaver-effect effect zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated \
  --plugins server,effect
```

This example assumes that `getTodo` also declares a `TodoNotFound` response:

```ts
import { createEffectHandlerRuntime } from "@rexeus/typeweaver-effect";
import { Data, Effect, Layer } from "effect";
import {
  adaptTodoEffectHandlers,
  createGetTodoSuccessResponse,
  createTodoNotFoundResponse,
  TodoRouter,
  TypeweaverApp,
} from "./api/generated/index.js";

class TodoMissing extends Data.TaggedError("TodoMissing")<{ readonly todoId: string }> {}

const runtime = createEffectHandlerRuntime(Layer.empty);

const requestHandlers = adaptTodoEffectHandlers(
  runtime,
  {
    handleGetTodoRequest: request =>
      request.param.todoId === "846a8c8d-28dc-4b66-ae6c-8d1c551430b2"
        ? Effect.succeed(
            createGetTodoSuccessResponse({
              body: { id: request.param.todoId, title: "Write a spec" },
            })
          )
        : Effect.fail(new TodoMissing({ todoId: request.param.todoId })),
  },
  {
    handleGetTodoRequest: () => createTodoNotFoundResponse({ body: { message: "Todo not found" } }),
  }
);

export const app = new TypeweaverApp().route(new TodoRouter({ requestHandlers }));
export const shutdown = () => runtime.dispose();
```

<!-- docs-example: effect-handler -->

- The second argument holds the handlers, the third turns each typed failure into a declared
  response.
- Create one runtime per application, not per request. Its Layer is shared by all requests; call
  `dispose()` on shutdown.
- Defects and interruption do not reach the error mapper. The server answers 500 without details.
- An aborted request interrupts its handler. Each operation runs in a span named
  `typeweaver.handler.<operationId>`.

## License

Apache 2.0
