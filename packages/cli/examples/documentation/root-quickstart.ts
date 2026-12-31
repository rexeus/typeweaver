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
