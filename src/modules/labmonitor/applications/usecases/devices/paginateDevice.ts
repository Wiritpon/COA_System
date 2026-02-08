import z from "zod";
import { DEVICE_CONNECTION_STATUS, DEVICE_DANGER_STATUS, DEVICE_STATUS } from "../../../domains/valueObject";
import { DeviceEntity } from "../../../domains/entities/device.entity";
import { TPaginateQuery, TPaginateResult, TUsecase } from "../../../../../common/types";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";


import { DeviceResponseDTO } from "../../dtos/device.dto";

interface PaginateDeviceDeps {
    deviceRepository: IDeviceRepository
}
interface PaginateDeviceProps extends TPaginateQuery<DeviceResponseDTO> {

}

export const PaginateDevice: TUsecase<PaginateDeviceDeps, PaginateDeviceProps, TPaginateResult<DeviceResponseDTO>> = (deps: PaginateDeviceDeps) => async (props: PaginateDeviceProps) => {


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