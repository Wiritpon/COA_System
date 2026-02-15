import { TUsecase } from "../../../../../common/types";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";
import LabmonitorPermissions from "../../../domains/permissions";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { DeviceResponseDTO } from "../../dtos/device.dto";

interface GetAllDevicesDeps {
    deviceRepository: IDeviceRepository
}

interface GetAllDevicesProps {
    context: UsecaseContext
}

export const GetAllDevices: TUsecase<GetAllDevicesDeps, GetAllDevicesProps, DeviceResponseDTO[]> = (deps: GetAllDevicesDeps) => async (props: GetAllDevicesProps) => {
    const guard = createGuard(props.context);
    guard.ensure(LabmonitorPermissions.Read);
    const devices = await deps.deviceRepository.findAll();
    return devices.map((d: any) => (DeviceResponseDTO.parse(d)));
}
