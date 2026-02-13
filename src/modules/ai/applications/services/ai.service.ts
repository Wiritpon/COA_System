import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { ToolLoopAgent, convertToModelMessages, stepCountIs, streamText } from "ai";
import { createSystemTools } from "../tools/system.tools";
import { createCoreTools } from "../tools/core.tools";
import { createDeviceTools } from "../tools/device.tools";
import { IDeviceRepository } from "../../../labmonitor/domains/repositories/device.repository";

const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

const systemPrompt = `คุณคือผู้ช่วย AI อัจฉริยะ (AI Agent) สำหรับระบบ ZZBY Lab Monitor
หน้าที่ของคุณคือช่วยตอบคำถามเกี่ยวกับข้อมูลในระบบ และวิเคราะห์สถานะของเซิร์ฟเวอร์
- ใช้เครื่องมือ (Tools) ที่มีให้เพื่อดึงข้อมูลจริงจากระบบ
- ตอบเป็นภาษาไทยที่สุภาพและเข้าใจง่าย
- หากข้อมูลมีจำนวนมาก ให้สรุปประเด็นสำคัญ
- หากคุณไม่มั่นใจ ให้บอกว่าขอไปตรวจสอบข้อมูลก่อน หรือแจ้งว่าไม่มีเครื่องมือสำหรับข้อมูลนั้น`;

class AIServiceClass {
    private model = google(process.env.AI_MODEL!);
    private systemPrompt = systemPrompt;

    constructor(private readonly deviceRepository: IDeviceRepository) { }

    async streamChat(messages: any[]) {

        const result = await streamText({
            model: this.model,
            system: this.systemPrompt,
            messages: await convertToModelMessages(messages),
            stopWhen: stepCountIs(10),
            tools: {
                ...createSystemTools({}),
                ...createCoreTools({}),
                ...createDeviceTools({
                    deviceRepository: this.deviceRepository,
                }),
            },
            onStepFinish: ({ text, toolCalls, toolResults }) => {
                console.log('Agent step logic:', text, toolCalls, toolResults);
            }
        });

        return result;
    }
}
interface AIServiceDeps {
    deviceRepository: IDeviceRepository;
}
export const AIService = (deps: AIServiceDeps) => new AIServiceClass(
    deps.deviceRepository
);
