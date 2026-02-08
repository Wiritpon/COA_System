import { DeviceResponseDTO, DeviceUpdateDTO } from "./device.dto";
import { DeviceEnvResponseDTO, DeviceEnvUpdateDTO } from "./device_env.dto";
import z from "zod";

export const DeviceAggsResponseDTO = DeviceResponseDTO.extend({
    device_envs: z.array(DeviceEnvResponseDTO)
})

export type DeviceAggsResponseDTO = z.infer<typeof DeviceAggsResponseDTO>

export const DeviceAggsUpdateDTO = DeviceUpdateDTO.extend({
    device_envs: z.array(DeviceEnvUpdateDTO)
}).refine((data) => {
    const envs = data.device_envs;
    const keys = envs.map(env => env.key);
    const uniqueKeys = new Set(keys);
    return keys.length === uniqueKeys.size;
}, {
    message: "Device environments must have unique keys",
    path: ["device_envs"]
})

export type DeviceAggsUpdateDTO = z.infer<typeof DeviceAggsUpdateDTO>