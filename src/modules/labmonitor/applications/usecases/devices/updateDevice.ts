import { TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { DeviceUpdateDTO, DeviceResponseDTO } from "../../dtos/device.dto";
import { BusinessValidationError } from "../../../../../common/errors";

interface UpdateDeviceDeps {
    deviceRepository: IDeviceRepository
}

interface UpdateDeviceProps {
    id: number
    dto: DeviceUpdateDTO
    userId?: number
}

export const UpdateDevice: TUsecase<UpdateDeviceDeps, UpdateDeviceProps, DeviceResponseDTO> = (deps: UpdateDeviceDeps) => async (props: UpdateDeviceProps) => {
    const validated = await DeviceUpdateDTO.parseAsync(props.dto);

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
        userId: props.userId
    });

    return DeviceResponseDTO.parse(device);
}
