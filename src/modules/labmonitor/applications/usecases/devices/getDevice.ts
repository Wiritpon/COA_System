import { TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { DeviceResponseDTO } from "../../dtos/device.dto";
import { BusinessValidationError } from "../../../../../common/errors";

interface GetDeviceDeps {
    deviceRepository: IDeviceRepository
}

interface GetDeviceProps {
    id: number
}

export const GetDevice: TUsecase<GetDeviceDeps, GetDeviceProps, DeviceResponseDTO> = (deps: GetDeviceDeps) => async (props: GetDeviceProps) => {
    const device = await deps.deviceRepository.findById({ id: props.id });

    if (!device) {
        throw new BusinessValidationError([{
            path: ['id'],
            message: 'Device not found',
            code: 'custom'
        }]);
    }

    return DeviceResponseDTO.parse(device);
}
