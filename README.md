# TypeWeaver

TypeWeaver is for TypeScript teams that describe an HTTP API once, with Zod, and generate everything
around it: types, validators, clients, server routers, and OpenAPI documents. All of them come from
the same contract, so they cannot drift apart. It is pre-1.0; minor releases can break.

## Start

Requires Node.js 24. This creates a complete Todo project with a contract, a config, and scripts:

```bash
pnpm dlx @rexeus/typeweaver init --target ./todo-api
cd todo-api
pnpm install
pnpm generate
```

<!-- docs-example: init-workflow -->

In an existing project, install the packages and write a spec at `api/spec/index.ts`:

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
```

<!-- docs-example: root-quickstart -->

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

<!-- docs-snippet: root-quickstart -->

Generate, then call the API:

```bash
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated --plugins clients
```

<!-- docs-example: generated-client -->

```ts
import { GetTodoRequestCommand, TodoClient } from "./api/generated/index.js";

const client = new TodoClient({ baseUrl: "https://api.example.com" });

const response = await client.send(
  new GetTodoRequestCommand({
    param: { todoId: "846a8c8d-28dc-4b66-ae6c-8d1c551430b2" },
  })
);

if (response.type === "GetTodoSuccess") {
  console.log(response.body.title);
}
```

<!-- docs-snippet: root-generated-client -->

## Packages

- [`typeweaver`](./packages/cli/README.md): the CLI that scaffolds, validates, and generates
- [`typeweaver-core`](./packages/core/README.md): the API for writing specs, and shared runtime
  types
- [`typeweaver-gen`](./packages/gen/README.md): the normalized model and the plugin contract
- Plugins: [`types`](./packages/types/README.md) (always on),
  [`clients`](./packages/clients/README.md), [`command`](./packages/command/README.md),
  [`server`](./packages/server/README.md), [`hono`](./packages/hono/README.md),
  [`effect`](./packages/effect/README.md), [`openapi`](./packages/openapi/README.md),
  [`aws-cdk`](./packages/aws-cdk/README.md)

The CLI bundles the spec, normalizes and validates it, and hands the same model to every selected
plugin. Each plugin writes its files into one output directory. A plugin that cannot represent part
of the contract reports it.

## Work on TypeWeaver

With Node.js 24 and pnpm:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm install --frozen-lockfile # links the CLI binary that the build created
pnpm test
```

A pull request runs the Quality Check workflow. Merging to `main` opens or updates a version pull
request from the pending changesets; merging that one publishes the packages to npm.

## License

Apache 2.0
