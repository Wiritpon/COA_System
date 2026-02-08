import { TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { DeviceResponseDTO } from "../../dtos/device.dto";
import { BusinessValidationError } from "../../../../../common/errors";

interface DeleteDeviceDeps {
    deviceRepository: IDeviceRepository
}

interface DeleteDeviceProps {
    id: number
}

export const DeleteDevice: TUsecase<DeleteDeviceDeps, DeleteDeviceProps, DeviceResponseDTO> = (deps: DeleteDeviceDeps) => async (props: DeleteDeviceProps) => {
    const existingDevice = await deps.deviceRepository.findById({ id: props.id });
    if (!existingDevice) {
        throw new BusinessValidationError([{
            path: ['id'],
            message: 'Device not found',
            code: 'custom'
        }]);
    }

    const device = await deps.deviceRepository.delete({ id: props.id });

    return DeviceResponseDTO.parse(device);
}
