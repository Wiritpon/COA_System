import Elysia from "elysia";
import { AIService } from "./applications/services/ai.service";

import { LabMonitorIoC } from "../labmonitor/ioc";

export const AIIoC = new Elysia({ name: "AIIoC" })
    .use(LabMonitorIoC)
    .decorate("aiService", AIService({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
    }));
