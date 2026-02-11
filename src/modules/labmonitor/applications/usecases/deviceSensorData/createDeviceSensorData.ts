import { TUsecase } from "../../../../../common/types";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { DeviceSensorDataCreateDTO, DeviceSensorDataResponseDTO } from "../../dtos/device_sensor_data.dto";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { IDeviceEnvRepository } from "../../../domains/repositories/device_env.repository";
import { DeviceEnvEntity } from "../../../domains/entities/device_env.entity";
import { ProcessSensorData, ProcessSensorNeedEnv } from "./proessDeviceSensorData";
import { BusinessValidationError } from "../../../../../common/errors";
import { DeviceEntity } from "../../../domains/entities/device.entity";

interface CreateDeviceSensorDataDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository
    deviceRepository: IDeviceRepository
    deviceEnvRepository: IDeviceEnvRepository
}

interface CreateDeviceSensorDataProps {
    dto: DeviceSensorDataCreateDTO
    userId?: number
}

export const CreateDeviceSensorData: TUsecase<CreateDeviceSensorDataDeps, CreateDeviceSensorDataProps, DeviceSensorDataResponseDTO> = (deps: CreateDeviceSensorDataDeps) => async (props: CreateDeviceSensorDataProps) => {

    const deivce = await deps.deviceRepository.findByName({ name: props.dto.device_name })
    if (!deivce) {
        throw new BusinessValidationError([{
            path: ['device_name'],
            message: 'Device not found',
            code: 'custom'
        }]);
    }
    let envs: DeviceEnvEntity[] = []
    if (ProcessSensorNeedEnv[props.dto.sensor_type]) {
        envs = await deps.deviceEnvRepository.findAll({ parentId: deivce.id })
    }

    const processed = await ProcessSensorData({})({
        sensor_id: props.dto.sensor_id,
        sensor_type: props.dto.sensor_type,
        raw_value: props.dto.raw_value,
        envs: envs,
    })

    const result = await deps.deviceSensorDataRepository.create({
        entity: {
            device_id: deivce.id,
            ...props.dto,
            sensor_timestamp: new Date(props.dto.sensor_timestamp),
            ...processed,
            raw_id: props.dto.raw_id ? props.dto.raw_id : undefined,
        },
        userId: props.userId
    });

    return DeviceSensorDataResponseDTO.parse({
        ...result
    });
}