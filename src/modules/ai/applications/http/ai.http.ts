import { Elysia, t } from "elysia";
import { AIIoC } from "../../ioc";
import z from "zod";
import { convertToModelMessages, streamText } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})
export const AIHttp = new Elysia({ prefix: "/ai" })
    .use(AIIoC)
    .post("/chat", async ({ aiService, body }) => {
        const { messages } = body;


        const result = await aiService.streamChat(messages);
        return result.toUIMessageStreamResponse();
    }, {
        body: z.object({
            id: z.string(),
            trigger: z.string(),
            messages: z.array(z.any())
        })

    });
