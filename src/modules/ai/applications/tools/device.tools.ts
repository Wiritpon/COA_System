import { z } from "zod";
import { logger } from "../../../../common/utils/logger";

import { createTool } from "./tool.helper";
import { IDeviceRepository } from "../../../labmonitor/domains/repositories/device.repository";
import { DeviceCreateDTO, DeviceResponseDTO } from "../../../labmonitor/applications/dtos/device.dto";
import { CreateDevice } from "../../../labmonitor/applications/usecases/devices/createDevice";
import { DeviceAggsCreateDTO } from "../../../labmonitor/applications/dtos/device.dto.aggs";
import { UsecaseContext } from "../../../../common/utils/guard";



export interface IDeviceTools {
    deviceRepository: IDeviceRepository;
    createDeviceUseCase: ReturnType<typeof CreateDevice>;
}

export const createDeviceTools = (deps: IDeviceTools, context: UsecaseContext) => {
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
                    userId: context.user?.id,
                    device: props.dto.name
                })
                const device = await deps.createDeviceUseCase({
                    dto: props.dto,
                    context: context
                })
                logger.info({
                    msg: "AI created device success",
                    userId: context.user?.id,
                    deviceId: device.id
                })
                return device;
            }
        }),
    };
};
