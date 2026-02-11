import { AnyTransaction } from "../../../../common/persistents/types";
import { ITransactionalRepository } from "../../../../common/repositories/repository.interface";
import { DeviceEntity } from "../entities/device.entity";

export interface IDeviceRepository extends ITransactionalRepository<DeviceEntity> {
    findByName({ name, transaction }: { name: string, transaction?: AnyTransaction }): Promise<DeviceEntity>;
}