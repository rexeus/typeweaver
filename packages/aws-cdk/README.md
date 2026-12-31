# `@rexeus/typeweaver-aws-cdk`

The TypeWeaver plugin that generates the route list of your API for an AWS API Gateway HTTP API (V2)
in a CDK stack. It ships with [`@rexeus/typeweaver`](../cli/README.md):

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated --plugins aws-cdk
```

```ts
import { TodoHttpApiRoutes } from "./api/generated/index.js";

const routes = new TodoHttpApiRoutes().getRoutes();
// [{ path: "/todos/{todoId}", methods: ["GET"] }]
```

<!-- docs-example: aws-cdk-routes -->

Paths already use the API Gateway syntax, and operations that share a path are one entry. In your
stack, add each entry to an `HttpApi` and map the `HttpMethod` values to the CDK enum. Integrations,
authorizers, stages, and permissions stay in your stack.

## License

Apache 2.0
