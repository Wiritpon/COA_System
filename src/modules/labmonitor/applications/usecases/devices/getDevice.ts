import { BusinessValidationError } from "../../../../../common/errors";
import { TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { IDeviceEnvRepository } from "../../../domains/repositories/device_env.repository";
import { DeviceResponseDTO } from "../../dtos/device.dto";
import { DeviceAggsResponseDTO } from "../../dtos/device.dto.aggs";

interface GetDeviceDeps {
    deviceRepository: IDeviceRepository
    deviceEnvRepository: IDeviceEnvRepository
}

interface GetDeviceProps {
    id: number
}





export const GetDevice: TUsecase<GetDeviceDeps, GetDeviceProps, DeviceResponseDTO> = (deps: GetDeviceDeps) => async (props: GetDeviceProps) => {
    const device = await deps.deviceRepository.findById({ id: props.id });
    const deviceEnv = await deps.deviceEnvRepository.findAll({ parentId: props.id });
    if (!device) {
        throw new BusinessValidationError([{
            path: ['id'],
            message: 'Device not found',
            code: 'custom'
        }]);
    }

    return DeviceAggsResponseDTO.parse({ ...device, device_envs: deviceEnv });
}
