# `@rexeus/typeweaver-clients`

The TypeWeaver plugin that generates typed Fetch clients. It ships with
[`@rexeus/typeweaver`](../cli/README.md):

```bash
pnpm add -D @rexeus/typeweaver
pnpm add @rexeus/typeweaver-core zod
pnpm typeweaver generate --input ./api/spec/index.ts --output ./api/generated --plugins clients
```

You get one client per resource and one request command per operation:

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

<!-- docs-example: generated-client -->

`send()` returns a union of all declared responses, errors included. Narrow it with `response.type`.

## Client options

| Option           | Meaning                                                         |
| ---------------- | --------------------------------------------------------------- |
| `baseUrl`        | Required, HTTP or HTTPS                                         |
| `fetchFn`        | Your own Fetch function; the default is `globalThis.fetch`      |
| `defaultHeaders` | Sent with every request unless the command sets the same header |
| `defaultQuery`   | Sent with every request unless the command sets the same key    |
| `signal`         | Cancels requests                                                |
| `timeoutMs`      | Aborts a request after this time                                |

## Errors

| Error                         | Cause                                                       |
| ----------------------------- | ----------------------------------------------------------- |
| `ApiClientConfigurationError` | Invalid base URL or timeout                                 |
| `RequestValidationError`      | The command input does not match the contract               |
| `RequestSerializationError`   | A value has no HTTP text form, such as an empty query array |
| `PathParameterError`          | A path parameter is missing, unexpected, or unsafe          |
| `NetworkError`                | Fetch failed, timed out, or was aborted                     |
| `ResponseParseError`          | The response body could not be read                         |
| `UnknownResponseError`        | The response matches no declared response                   |

## License

Apache 2.0
