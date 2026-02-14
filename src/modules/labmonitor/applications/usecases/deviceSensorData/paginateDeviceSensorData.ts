import { TPaginateQuery, TPaginateResult } from "../../../../../common/types";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { DeviceSensorDataEntity } from "../../../domains/entities/device_sensor_data.entity";
import { DeviceSensorDataResponseDTO } from "../../dtos/device_sensor_data.dto";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";

interface PaginateDeviceSensorDataDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository
}

interface PaginateDeviceSensorDataProps extends TPaginateQuery<DeviceSensorDataEntity> {
    context: UsecaseContext
}

import LabmonitorPermissions from "../../../domains/permissions";

export const PaginateDeviceSensorData = (deps: PaginateDeviceSensorDataDeps) => async (props: PaginateDeviceSensorDataProps): Promise<TPaginateResult<DeviceSensorDataResponseDTO>> => {
    const guard = createGuard(props.context);
    guard.ensure(LabmonitorPermissions.Read);
    const result = await deps.deviceSensorDataRepository.paginate({ query: props });

    return {
        ...result,
        data: result.data.map(item => DeviceSensorDataResponseDTO.parse({
            ...item,
        }))
    };
}
