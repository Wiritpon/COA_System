import { TPaginateQuery, TPaginateResult } from "../../../../../common/types";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { DeviceSensorDataEntity } from "../../../domains/entities/device_sensor_data.entity";
import { DeviceSensorDataResponseDTO } from "../../dtos/device_sensor_data.dto";

interface PaginateDeviceSensorDataDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository
}

export const PaginateDeviceSensorData = (deps: PaginateDeviceSensorDataDeps) => async (query: TPaginateQuery<DeviceSensorDataEntity>): Promise<TPaginateResult<DeviceSensorDataResponseDTO>> => {
    const result = await deps.deviceSensorDataRepository.paginate({ query });

    return {
        ...result,
        data: result.data.map(item => DeviceSensorDataResponseDTO.parse({
            ...item,
        }))
    };
}
