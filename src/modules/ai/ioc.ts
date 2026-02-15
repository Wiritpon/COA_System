import Elysia from "elysia";
import { AIService } from "./applications/services/ai.service";

import { LabMonitorIoC } from "../labmonitor/ioc";
import { DeviceUseCase } from "../labmonitor/applications/http/device.usecase.http";
import { ConfigIoC } from "../config/ioc";

export const AIIoC = new Elysia({ name: "AIIoC" })
    .use(ConfigIoC)
    .use(LabMonitorIoC)
    .decorate("aiService", AIService({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        createDeviceUseCase: DeviceUseCase.decorator.createDevice,
        updateDeviceUseCase: DeviceUseCase.decorator.updateDevice,
        getAllDevicesUseCase: DeviceUseCase.decorator.getAllDevices,
    }));
