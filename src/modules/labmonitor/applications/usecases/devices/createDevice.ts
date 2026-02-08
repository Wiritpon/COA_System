import { TPaginateResult, TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { DeviceCreateDTO, DeviceResponseDTO } from "../../dtos/device.dto";

interface CreateDeviceDeps {
    deviceRepository: IDeviceRepository
}

interface CreateDeviceProps {
    dto: DeviceCreateDTO
    userId?: number
}

export const CreateDevice: TUsecase<CreateDeviceDeps, CreateDeviceProps, DeviceResponseDTO> = (deps: CreateDeviceDeps) => async (props: CreateDeviceProps) => {
    const validated = await DeviceCreateDTO.parseAsync(props.dto);

    // Ensure last_seen and description are at least null if not provided
    const entity = {
        ...validated,
        description: validated.description ?? null,
        last_seen: validated.last_seen ?? null,
        raw_id: validated.raw_id ?? null,
    };

    const device = await deps.deviceRepository.create({
        entity,
        userId: props.userId
    });

    return DeviceResponseDTO.parse(device);
}
