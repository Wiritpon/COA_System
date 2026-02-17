import { DeviceSensorDataEntity } from "../entities/device_sensor_data.entity";
import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";

export interface IDeviceSensorDataRepository extends ITransactionalRepository<DeviceSensorDataEntity> {
}
