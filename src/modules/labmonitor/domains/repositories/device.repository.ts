import { ITransactionalRepository } from "../../../../common/repositories/repository.interface";
import { DeviceEntity } from "../entities/device.entity";

export interface IDeviceRepository extends ITransactionalRepository<DeviceEntity> {
}