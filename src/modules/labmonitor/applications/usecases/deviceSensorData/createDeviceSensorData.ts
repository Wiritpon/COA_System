import { TUsecase } from "../../../../../common/types";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { DeviceSensorDataCreateDTO, DeviceSensorDataResponseDTO } from "../../dtos/device_sensor_data.dto";

interface CreateDeviceSensorDataDeps {
    deviceSensorDataRepository: IDeviceSensorDataRepository
}

interface CreateDeviceSensorDataProps {
    dto: DeviceSensorDataCreateDTO
    userId?: number
}

export const CreateDeviceSensorData: TUsecase<CreateDeviceSensorDataDeps, CreateDeviceSensorDataProps, DeviceSensorDataResponseDTO> = (deps: CreateDeviceSensorDataDeps) => async (props: CreateDeviceSensorDataProps) => {
    const validated = await DeviceSensorDataCreateDTO.parseAsync(props.dto);

    const result = await deps.deviceSensorDataRepository.create({
        entity: {
            ...validated,
            process_value_number: validated.process_value_number ?? null,
            process_value_text: validated.process_value_text ?? null,
        },
        userId: props.userId
    });

    return DeviceSensorDataResponseDTO.parse(result);
}
