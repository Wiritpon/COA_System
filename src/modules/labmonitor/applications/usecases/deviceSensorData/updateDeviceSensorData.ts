import { BusinessValidationError } from "../../../../../common/errors";
import { TUsecase } from "../../../../../common/types";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { DeviceSensorDataResponseDTO, DeviceSensorDataUpdateDTO } from "../../dtos/device_sensor_data.dto";

interface UpdateDeviceSensorDataDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository
}

interface UpdateDeviceSensorDataProps {
    id: number
    dto: DeviceSensorDataUpdateDTO
    userId?: number
}

export const UpdateDeviceSensorData: TUsecase<UpdateDeviceSensorDataDeps, UpdateDeviceSensorDataProps, DeviceSensorDataResponseDTO> = (deps: UpdateDeviceSensorDataDeps) => async (props: UpdateDeviceSensorDataProps) => {
    const validated = await DeviceSensorDataUpdateDTO.parseAsync(props.dto);

    const existing = await deps.deviceSensorDataRepository.findById({ id: props.id });
    if (!existing) {
        throw new BusinessValidationError([{
            path: ['id'],
            message: 'Device sensor data not found',
            code: 'custom'
        }]);
    }

    const result = await deps.deviceSensorDataRepository.update({
        id: props.id,
        entity: validated,
        userId: props.userId
    });

    return DeviceSensorDataResponseDTO.parse(result);
}
