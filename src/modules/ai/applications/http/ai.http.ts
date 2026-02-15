import { Elysia, status, t } from "elysia";
import { AIIoC } from "../../ioc";
import z from "zod";
import { convertToModelMessages, streamText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})
export const AIHttp = new Elysia({ prefix: "/ai" })
    .use(AIIoC)
    .use(AuthMiddleware)
    .post("/chat", async ({ aiService, body, user, permissions }) => {
        if (process.env.AI_ENABLED !== 'true') {
            return status(400, "AI is not enabled")
        }
        const { messages } = body;


        const result = await aiService.streamChat(messages, { user, permissions: permissions as any || [] });
        return result.toUIMessageStreamResponse();
    }, {
        body: z.object({
            id: z.string(),
            trigger: z.string(),
            messages: z.array(z.any())
        })

    });
