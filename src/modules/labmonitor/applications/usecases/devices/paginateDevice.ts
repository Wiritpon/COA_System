import z from "zod";
import { DEVICE_CONNECTION_STATUS, DEVICE_DANGER_STATUS, DEVICE_STATUS } from "../../../domains/valueObject";
import { DeviceEntity } from "../../../domains/entities/device.entity";
import { TPaginateQuery, TPaginateResult, TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { createGuard, UsecaseContext } from "../../../../../common/utils/guard";


import { DeviceResponseDTO } from "../../dtos/device.dto";

interface PaginateDeviceDeps {
    deviceRepository: IDeviceRepository
}
interface PaginateDeviceProps extends TPaginateQuery<DeviceResponseDTO> {
    context: UsecaseContext
}

export const PaginateDevice: TUsecase<PaginateDeviceDeps, PaginateDeviceProps, TPaginateResult<DeviceResponseDTO>> = (deps: PaginateDeviceDeps) => async (props: PaginateDeviceProps) => {
    const guard = createGuard(props.context);
    guard.ensure("labmonitor:read");


    let { page, limit, filter, sort, withAudit } = props
    page = page || 1
    limit = limit || 20
    filter = filter || []
    sort = sort || []
    withAudit = withAudit || false

    return await deps.deviceRepository.paginate({
        query: { page, limit, filter, sort, withAudit }
    });
}