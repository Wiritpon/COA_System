import { TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { DeviceUpdateDTO, DeviceResponseDTO } from "../../dtos/device.dto";
import { BusinessValidationError } from "../../../../../common/errors";
import { DeviceAggsResponseDTO, DeviceAggsUpdateDTO } from "../../dtos/device.dto.aggs";
import { IDeviceEnvRepository } from "../../../domains/repositories/device_env.repository";
import z from "zod";
import { DEVICE_METADATA_TYPE } from "../../../domains/valueObject";
import { AnyPgTransaction } from "../../../../../common/persistents/types";

interface UpdateDeviceDeps {
    deviceRepository: IDeviceRepository
    deviceEnvRepository: IDeviceEnvRepository
}

interface UpdateDeviceProps {
    id: number
    dto: DeviceAggsUpdateDTO
    userId?: number
}

export const UpdateDevice: TUsecase<UpdateDeviceDeps, UpdateDeviceProps, DeviceAggsResponseDTO> = (deps: UpdateDeviceDeps) => async (props: UpdateDeviceProps) => {

    const syncDeviceEnvs = async (deviceId: number, envs: DeviceAggsUpdateDTO['device_envs'], transaction?: AnyPgTransaction) => {

        if (envs) {
            const envIds = new Set<string>();
            for (const env of envs) {
                if (envIds.has(env.key)) {
                    return new BusinessValidationError([
                        {
                            path: ['device_envs'],
                            message: 'Device environment key must be unique',
                            code: 'custom'
                        }
                    ]);
                }
                envIds.add(env.key);
            }
        }

        const existingEnvs = await deps.deviceEnvRepository.findAll({
            parentId: deviceId,
            transaction: transaction
        });
        const incomingIds = new Set(envs?.filter(s => s.id).map(s => s.id) || []);

        for (const existing of existingEnvs) {
            if (!incomingIds.has(existing.id)) {
                await deps.deviceEnvRepository.delete({
                    parentId: deviceId,
                    id: existing.id,
                    transaction: transaction
                });
            }
        }

        if (envs) {
            for (const env of envs) {
                if (env.id) {
                    await deps.deviceEnvRepository.update({
                        parentId: deviceId,
                        id: env.id,
                        entity: {
                            key: env.key,
                            type: env.type as DEVICE_METADATA_TYPE,
                            value: env.value
                        },
                        transaction: transaction
                    });
                } else {
                    await deps.deviceEnvRepository.create({
                        parentId: deviceId,
                        entity: {
                            device_id: deviceId,
                            key: env.key,
                            type: env.type as DEVICE_METADATA_TYPE,
                            value: env.value
                        },
                        transaction: transaction
                    });
                }
            }
        }


        return null;
    }

    // const syncDeviceSensors = async (deviceId: number, sensors: DeviceAggsUpdateDTO['device_sensors']) => {
    //     //check sensors is not duplicate
    //     // i want to counnt sensors.sensor_id is duplicate or not
    //     if (sensors) {
    //         const sensorIds = new Set<string>();
    //         for (const sensor of sensors) {
    //             if (sensorIds.has(sensor.sensor_id)) {
    //                 return IssueFactory({
    //                     code: "VALIDATION_ERROR",
    //                     message: "Duplicate sensor ID",
    //                     path: "device_sensors"
    //                 });
    //             }
    //             sensorIds.add(sensor.sensor_id);
    //         }
    //     }

    //     const existingSensors = await this.deviceSensorRepository.findAll(deviceId);
    //     const incomingIds = new Set(sensors?.filter(s => s.id).map(s => s.id));
    //     for (const existing of existingSensors) {
    //         if (!incomingIds.has(existing.id)) {
    //             await this.deviceSensorRepository.delete(deviceId, existing.id);
    //         }
    //     }

    //     if (sensors) {
    //         for (const sensor of sensors) {
    //             if (sensor.id) {
    //                 await this.deviceSensorRepository.update(deviceId, sensor.id, sensor);
    //             } else {
    //                 await this.deviceSensorRepository.create(deviceId, sensor);
    //             }
    //         }
    //     }


    //     return null;
    // }

    return deps.deviceRepository.transaction(async (tx) => {
        const validated = await DeviceAggsUpdateDTO
            .superRefine((data, ctx) => {
                if (data.device_envs.length === 0) {
                    // key in data_envs is unique
                    const keys = data.device_envs.map((item) => item.key);
                    const uniqueKeys = new Set(keys);
                    if (keys.length !== uniqueKeys.size) {
                        ctx.addIssue({
                            code: z.ZodIssueCode.custom,
                            path: ['device_envs'],
                            message: 'Device environment key must be unique'
                        })
                    }
                }
            }).parseAsync(props.dto);

        const existingDevice = await deps.deviceRepository.findById({ id: props.id });
        if (!existingDevice) {
            throw new BusinessValidationError([{
                path: ['id'],
                message: 'Device not found',
                code: 'custom'
            }]);
        }

        const device = await deps.deviceRepository.update({
            id: props.id,
            entity: validated,
            userId: props.userId,
            transaction: tx
        });

        await syncDeviceEnvs(props.id, validated.device_envs, tx as AnyPgTransaction);

        const deviceEnv = await deps.deviceEnvRepository.findAll({ parentId: props.id });

        return DeviceAggsResponseDTO.parse({ ...device, device_envs: deviceEnv });
    })
}


