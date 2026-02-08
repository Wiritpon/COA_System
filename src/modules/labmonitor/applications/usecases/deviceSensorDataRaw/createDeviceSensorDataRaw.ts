import { BusinessValidationError } from "../../../../../common/errors";
import { TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { IDeviceSensorDataRawRepository } from "../../../domains/repositories/device_sensor_data_raw.repository";
import { DeviceSensorDataRawCreateDTO, DeviceSensorDataRawResponseDTO } from "../../dtos/device_sensor_data_raw.dto";

interface CreateDeviceSensorDataRawDeps {
    deviceSensorDataRawRepository: IDeviceSensorDataRawRepository
    deviceRepository: IDeviceRepository
}

interface CreateDeviceSensorDataRawProps {
    dto: DeviceSensorDataRawCreateDTO
    userId?: number
}

export const CreateDeviceSensorDataRaw: TUsecase<CreateDeviceSensorDataRawDeps, CreateDeviceSensorDataRawProps, DeviceSensorDataRawResponseDTO> = (deps: CreateDeviceSensorDataRawDeps) => async (props: CreateDeviceSensorDataRawProps) => {
    const validated = await DeviceSensorDataRawCreateDTO.parseAsync(props.dto);

    // Find device_id by device_name
    const devices = await deps.deviceRepository.paginate({
        query: {
            page: 1,
            limit: 1,
            filter: [{ key: 'name', operator: '=', value: validated.device_name }],
            sort: [],
            withAudit: false
        }
    });

    if (devices.data.length === 0) {
        throw new BusinessValidationError([{
            path: ['device_name'],
            message: `Device with name "${validated.device_name}" not found`,
            code: 'custom'
        }]);
    }

    const deviceId = devices.data[0].id;

    const result = await deps.deviceSensorDataRawRepository.create({
        entity: {
            ...validated,
            device_id: deviceId
        },
        userId: props.userId
    });

    return DeviceSensorDataRawResponseDTO.parse(result);
}
