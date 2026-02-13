import { google } from "@ai-sdk/google";
import { ToolLoopAgent } from "ai";
import { createSystemTools } from "../tools/system.tools";
import { createCoreTools } from "../tools/core.tools";
import { createDeviceTools } from "../tools/device.tools";
import { IDeviceRepository } from "../../../labmonitor/domains/repositories/device.repository";

class AIServiceClass {
    private model = google(process.env.AI_MODEL!);
    private systemPrompt = `คุณคือผู้ช่วย AI อัจฉริยะ (AI Agent) สำหรับระบบ ZZBY Lab Monitor
หน้าที่ของคุณคือช่วยตอบคำถามเกี่ยวกับข้อมูลในระบบ และวิเคราะห์สถานะของเซิร์ฟเวอร์
- ใช้เครื่องมือ (Tools) ที่มีให้เพื่อดึงข้อมูลจริงจากระบบ
- ตอบเป็นภาษาไทยที่สุภาพและเข้าใจง่าย
- หากข้อมูลมีจำนวนมาก ให้สรุปประเด็นสำคัญ
- หากคุณไม่มั่นใจ ให้บอกว่าขอไปตรวจสอบข้อมูลก่อน หรือแจ้งว่าไม่มีเครื่องมือสำหรับข้อมูลนั้น`;

    constructor(private readonly deviceRepository: IDeviceRepository) { }

    async simpleChat(messages: any[]) {
        const agent = new ToolLoopAgent({
            model: this.model,
            instructions: this.systemPrompt,
            tools: {
                ...createSystemTools({}),
                ...createCoreTools({}),
                ...createDeviceTools({
                    deviceRepository: this.deviceRepository,
                }),
            },
        });

        const result = await agent.generate({
            messages: messages,
        });

        return {
            text: result.text,
            usage: result.usage,
            finishReason: result.finishReason,
            warnings: result.warnings,
            toolCalls: result.toolCalls,
            toolResults: result.toolResults,
            steps: result.steps.length,
        };
    }
}
interface AIServiceDeps {
    deviceRepository: IDeviceRepository;
}
export const AIService = (deps: AIServiceDeps) => new AIServiceClass(
    deps.deviceRepository
);
