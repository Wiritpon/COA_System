import { AnyTransaction } from "../../../../common/persistents/types";
import { ITransactionalRepository } from "../../../../common/repositories/repository.interface";
import { DeviceEntity } from "../entities/device.entity";

export interface IDeviceRepository extends ITransactionalRepository<DeviceEntity> {
    healthCheck({ minutes }: { minutes: number }): unknown;
    findByName({ name, transaction }: { name: string, transaction?: AnyTransaction }): Promise<DeviceEntity>;
    findByToken({ token, transaction }: { token: string, transaction?: AnyTransaction }): Promise<DeviceEntity | null>;
}