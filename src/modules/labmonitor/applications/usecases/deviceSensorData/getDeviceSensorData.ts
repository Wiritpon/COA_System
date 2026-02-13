import { BusinessValidationError } from "../../../../../common/errors";
import { TUsecase } from "../../../../../common/types";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { DeviceSensorDataResponseDTO } from "../../dtos/device_sensor_data.dto";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";

interface GetDeviceSensorDataDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository
}

interface GetDeviceSensorDataProps {
    id: number
    context: UsecaseContext
}

export const GetDeviceSensorData: TUsecase<GetDeviceSensorDataDeps, GetDeviceSensorDataProps, DeviceSensorDataResponseDTO> = (deps: GetDeviceSensorDataDeps) => async (props: GetDeviceSensorDataProps) => {
    const guard = createGuard(props.context);
    guard.ensure("labmonitor:read");
    const result = await deps.deviceSensorDataRepository.findById({ id: props.id });

    if (!result) {
        throw new BusinessValidationError([{
            path: ['id'],
            message: 'Device sensor data not found',
            code: 'custom'
        }]);
    }

    return DeviceSensorDataResponseDTO.parse({
        ...result,
    });
}
