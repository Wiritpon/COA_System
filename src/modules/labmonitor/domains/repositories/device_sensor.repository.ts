import { ITransactionalChildTableRepository } from "../../../../common/repositories/repository.interface";
import { DeviceSensorEntity } from "../entities/device_sensor.entity";
import { AnyTransaction } from "../../../../common/persistents/types";

export interface IDeviceSensorRepository extends ITransactionalChildTableRepository<DeviceSensorEntity> {
    findBySensorId(props: {
        parentId: number;
        sensorId: string;
        transaction?: AnyTransaction
    }): Promise<DeviceSensorEntity | null>;
}
