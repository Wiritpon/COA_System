import { Elysia, t } from "elysia";
import { AIIoC } from "../../ioc";

export const AIHttp = new Elysia({ prefix: "/ai" })
    .use(AIIoC)
    .post("/chat", async ({ aiService, body }) => {
        const { messages } = body;
        return await aiService.simpleChat(messages);
    }, {
        body: t.Object({
            messages: t.Array(t.Object({
                role: t.Union([t.Literal("user"), t.Literal("assistant"), t.Literal("system")]),
                content: t.String()
            }))
        })
    });
