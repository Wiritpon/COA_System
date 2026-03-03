import { BusinessValidationError } from "../../../../../src/common/errors";
import { TUsecase } from "../../../../../src/common/types";
import { DeviceSensorDataRawEntity } from "../../../domains/entities/device_sensor_data_raw.entity";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { IDeviceEnvRepository } from "../../../domains/repositories/device_env.repository";
import { IDeviceSensorRepository } from "../../../domains/repositories/device_sensor.repository";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { IDeviceSensorDataRawRepository } from "../../../domains/repositories/device_sensor_data_raw.repository";
import { PROCESS_STATUS } from "../../../domains/valueObject";
import { DeviceSensorDataRawCreateDTO, DeviceSensorDataRawResponseDTO } from "../../dtos/device_sensor_data_raw.dto";
import { UpdateLastSeenUseCase } from "../devices/updateLastSeen";
import { ProcessSensorData } from "../deviceSensorData/proessDeviceSensorData";
import { CalculateSensorDangerStatus } from "../deviceSensorData/checkSensorThreshold";
import { UpdateSensorStatus } from "../deviceSensorData/updateSensorStatus";
import { createGuard, UsecaseContext } from "../../../../../src/common/utils/guard";

interface CreateDeviceSensorDataRawDeps {
    deviceSensorDataRawRepository: IDeviceSensorDataRawRepository
    deviceRepository: IDeviceRepository
    deviceEnvRepository: IDeviceEnvRepository,
    deviceSensorRepository: IDeviceSensorRepository,
    deviceSensorDataRepository: IDeviceSensorDataRepository,
}

interface CreateDeviceSensorDataRawProps {
    dto: DeviceSensorDataRawCreateDTO
    context: UsecaseContext
}

import LabmonitorPermissions from "../../../domains/permissions";

export const CreateDeviceSensorDataRaw: TUsecase<CreateDeviceSensorDataRawDeps, CreateDeviceSensorDataRawProps, DeviceSensorDataRawResponseDTO> = (deps: CreateDeviceSensorDataRawDeps) => async (props: CreateDeviceSensorDataRawProps) => {
    const guard = createGuard(props.context);
    //guard.ensure(LabmonitorPermissions.Ingest);

    return await deps.deviceRepository.transaction(async (tx) => {
        const validated = props.dto;

        // Find device_id by device_name
        const device = await deps.deviceRepository.findByName({
            name: validated.device_name,
            transaction: tx
        });

        if (!device) {
            throw new BusinessValidationError([{
                path: ['device_name'],
                message: `Device with name "${validated.device_name}" not found`,
                code: 'custom'
            }]);
        }

        if (device.token && device.token !== validated.device_token) {
            throw new BusinessValidationError([{
                path: ['device_token'],
                message: `Invalid device token for device "${validated.device_name}"`,
                code: 'custom'
            }]);
        }

        const result = await deps.deviceSensorDataRawRepository.create({
            entity: {
                ...validated,
                process_status: PROCESS_STATUS.PENDING,
                device_id: device.id
            },
            userId: guard.user?.id,
            transaction: tx
        });


        let backgroundTasks = props.context.backgroundTasks
        if (backgroundTasks) {
            backgroundTasks.addTask(
                ProcessRawSubUsecase({
                    ...deps,
                    processSensorDataUsecase: ProcessSensorData(deps)
                })
                , { entity: result }
            )

            backgroundTasks.addTask(
                UpdateLastSeenUseCase({
                    deviceRepository: deps.deviceRepository
                })
                , { device_id: device.id, userId: guard.user?.id }
            )
        }

        return DeviceSensorDataRawResponseDTO.parse(result);
    })
}

interface ProcessRawSubUsecaseDeps {
    deviceRepository: IDeviceRepository
    deviceEnvRepository: IDeviceEnvRepository
    deviceSensorRepository: IDeviceSensorRepository
    deviceSensorDataRepository: IDeviceSensorDataRepository
    deviceSensorDataRawRepository: IDeviceSensorDataRawRepository
    processSensorDataUsecase: ReturnType<typeof ProcessSensorData>
}

interface ProcessRawSubUsecaseProps {
    entity: DeviceSensorDataRawEntity

}
const ProcessRawSubUsecase = (deps: ProcessRawSubUsecaseDeps) => async ({ entity }: ProcessRawSubUsecaseProps) => {

    let values = entity.values
    let device_id = entity.device_id
    let processed_success_data: any[] = []

    try {
        return await deps.deviceRepository.transaction(async (transaction) => {

            const process = async (entity: DeviceSensorDataRawEntity) => {

                console.log("start process", entity)
                const device = await deps.deviceRepository.findById({ id: device_id })
                if (!device) {
                    throw new BusinessValidationError([{
                        path: ['device_id'],
                        message: 'Device not found',
                        code: 'custom'
                    }]);
                }
                const envs = await deps.deviceEnvRepository.findAll({ parentId: device.id })
                const device_sensors = await deps.deviceSensorRepository.findAll({ parentId: device.id })
                for (const sensor_id in values) {
                    const sensor = device_sensors.find((s) => s.sensor_id === sensor_id)
                    if (!sensor) {
                        throw new BusinessValidationError([{
                            path: ['sensor_id'],
                            message: 'Sensor not found',
                            code: 'custom'
                        }]);
                    }

                    let processed = await deps.processSensorDataUsecase({
                        envs: envs,
                        sensor_id: sensor_id,
                        sensor_type: sensor.sensor_type,
                        raw_value: values[sensor_id],
                    })

                    if (!(processed.process_value_number || processed.process_value_text)) {
                        continue;
                    }

                    // Calculate danger status before creating (pass sensor to avoid query)
                    const dangerStatus = await CalculateSensorDangerStatus(
                        deps.deviceSensorRepository,
                        device_id,
                        sensor_id,
                        processed.process_value_number ?? undefined,
                        sensor // Pass existing sensor entity to avoid query
                    );

                    let newEntity = {
                        ...entity,
                        ...processed,
                        id: undefined,
                        device_id: device_id,
                        sensor_id: sensor_id,
                        sensor_type: sensor.sensor_type,
                        sensor_timestamp: entity.createdAt,
                        raw_value: values[sensor_id],
                        raw_id: entity.id,
                        dangerStatus: dangerStatus,
                    }


                    let result = await deps.deviceSensorDataRepository.create({
                        entity: newEntity,
                        userId: entity.createdBy ?? undefined,
                        transaction: transaction
                    })

                    // Update sensor danger_status using helper (pass sensor to avoid query)
                    await UpdateSensorStatus({
                        deviceSensorRepository: deps.deviceSensorRepository,
                        deviceId: device_id,
                        sensorId: sensor_id,
                        dangerStatus: dangerStatus,
                        userId: entity.createdBy ?? undefined,
                        transaction: transaction,
                        sensor: sensor // Pass existing sensor entity to avoid query
                    });

                    processed_success_data.push(result)
                }
                console.log("end process")

            }

            await process(entity)

            await deps.deviceSensorDataRawRepository.update({
                id: entity.id,
                entity: {
                    process_status: processed_success_data.length == 0 ? PROCESS_STATUS.FAILED : processed_success_data.length === Object.keys(values).length ? PROCESS_STATUS.COMPLETED : PROCESS_STATUS.PARTIAL_SUCCESS
                },
                userId: entity.createdBy ?? undefined,
                transaction: transaction
            })
        })
    } catch (error) {
        console.error("ProcessRawSubUsecase error:", error);
        await deps.deviceSensorDataRawRepository.update({
            id: entity.id,
            entity: {
                process_status: PROCESS_STATUS.FAILED
            },
            userId: entity.createdBy ?? undefined
        })
    }
}
