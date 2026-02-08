import { z } from "zod";
import { DEVICE_SENSOR_DATA_TYPE, DEVICE_SENSOR_TYPE } from "../../domains/valueObject";

export const DeviceSensorDataResponseDTO = z.object({
    id: z.number(),
    sensor_id: z.string(),
    device_name: z.string(),
    sensor_type: z.nativeEnum(DEVICE_SENSOR_TYPE),
    sensor_data_type: z.nativeEnum(DEVICE_SENSOR_DATA_TYPE),
    sensor_timestamp: z.coerce.date(),
    raw_value: z.string(),
    process_value_number: z.number().nullable(),
    process_value_text: z.string().nullable(),
    raw_id: z.number(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    deletedAt: z.coerce.date().nullable(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable()
});

export type DeviceSensorDataResponseDTO = z.infer<typeof DeviceSensorDataResponseDTO>;

export const DeviceSensorDataCreateDTO = z.object({
    sensor_id: z.string(),
    device_name: z.string(),
    sensor_type: z.nativeEnum(DEVICE_SENSOR_TYPE),
    sensor_data_type: z.nativeEnum(DEVICE_SENSOR_DATA_TYPE),
    sensor_timestamp: z.coerce.date(),
    raw_value: z.any(),
    process_value_number: z.number().nullable().optional(),
    process_value_text: z.string().nullable().optional(),
    raw_id: z.number()
});

export type DeviceSensorDataCreateDTO = z.infer<typeof DeviceSensorDataCreateDTO>;

export const DeviceSensorDataUpdateDTO = DeviceSensorDataCreateDTO.partial();

export type DeviceSensorDataUpdateDTO = z.infer<typeof DeviceSensorDataUpdateDTO>;
