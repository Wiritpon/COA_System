import { TPaginateQuery, TPaginateResult, TUsecase } from "../../../../../common/types";
import { IDeviceSensorDataRawRepository } from "../../../domains/repositories/device_sensor_data_raw.repository";
import { DeviceSensorDataRawResponseDTO } from "../../dtos/device_sensor_data_raw.dto";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";

interface PaginateDeviceSensorDataRawDeps {
    deviceSensorDataRawRepository: IDeviceSensorDataRawRepository
}

interface PaginateDeviceSensorDataRawProps extends TPaginateQuery<DeviceSensorDataRawResponseDTO> {
    context: UsecaseContext
}

export const PaginateDeviceSensorDataRaw: TUsecase<PaginateDeviceSensorDataRawDeps, PaginateDeviceSensorDataRawProps, TPaginateResult<DeviceSensorDataRawResponseDTO>> = (deps: PaginateDeviceSensorDataRawDeps) => async (props: PaginateDeviceSensorDataRawProps) => {
    const guard = createGuard(props.context);
    guard.ensure("labmonitor:read");
    const result = await deps.deviceSensorDataRawRepository.paginate({ query: props as any });

    return {
        ...result,
        data: result.data.map(item => DeviceSensorDataRawResponseDTO.parse(item))
    };
}
