import { z } from "zod";
import { logger } from "../../../../common/utils/logger";

import { createTool } from "./tool.helper";
import { IDeviceRepository } from "../../../labmonitor/domains/repositories/device.repository";
import { DeviceCreateDTO, DeviceResponseDTO } from "../../../labmonitor/applications/dtos/device.dto";
import { CreateDevice } from "../../../labmonitor/applications/usecases/devices/createDevice";
import { DeviceAggsCreateDTO } from "../../../labmonitor/applications/dtos/device.dto.aggs";



export interface IDeviceTools {
    deviceRepository: IDeviceRepository;
    createDeviceUseCase: ReturnType<typeof CreateDevice>;
}

export const createDeviceTools = (deps: IDeviceTools, userId?: number) => {
    const deviceRepository = deps.deviceRepository;

    return {
        list_devices: createTool({
            description: "ดึงรายชื่ออุปกรณ์ (Device) ทั้งหมดในระบบ เพื่อตรวจสอบสถานะ",
            parameters: z.object({}),
            execute: async () => {
                const devices = await deviceRepository.findAll();
                return devices.map((d: any) => (DeviceResponseDTO.parse(d)));
            },
        }),
        create_device: createTool({
            description: "สร้างอุปกรณ์ใหม่ในระบบ (Create Device)",
            parameters: z.object({
                dto: DeviceAggsCreateDTO
            }),
            execute: async (props) => {
                logger.info({
                    msg: "AI creating device",
                    userId,
                    device: props.dto.name
                })
                // @ts-ignore
                const device = await deps.createDeviceUseCase({
                    dto: props.dto,
                    userId: userId
                })
                logger.info({
                    msg: "AI created device success",
                    userId,
                    deviceId: device.id
                })
                return device;
            }
        }),
    };
};
