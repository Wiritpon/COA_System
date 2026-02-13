import { z } from "zod";
import pgClient from "../../../../common/persistents/pgClient";
import { DevicePgRepository } from "../../../labmonitor/persistents/pg/repositories/device.pg.repository";
import { createTool } from "./tool.helper";
import { IDeviceRepository } from "../../../labmonitor/domains/repositories/device.repository";
import { DeviceResponseDTO } from "../../../labmonitor/applications/dtos/device.dto";



export interface IDeviceTools {
    deviceRepository: IDeviceRepository;
}

export const createDeviceTools = (deps: IDeviceTools) => {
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
    };
};
