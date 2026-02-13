import { ToolLoopAgent } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import "dotenv/config";

// Mock Tool
const get_time = {
    description: "Get the current time",
    parameters: z.object({}),
    execute: async () => ({ time: new Date().toISOString() }),
};

const agent = new ToolLoopAgent({
    model: google(process.env.AI_MODEL!),
    system: "You are a helpful agent.",
    tools: { get_time },
});

try {
    const result = await agent.generate({
        messages: [{ role: "user", content: "What time is it?" }],
    });
    console.log("Agent Result:", result.text);
    console.log("Steps taken:", result.steps.length);
} catch (e) {
    console.error("Error:", e);
}
