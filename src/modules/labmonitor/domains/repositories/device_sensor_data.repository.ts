import { ITransactionalRepository } from "../../../../common/repositories/repository.interface";
import { DeviceSensorDataEntity } from "../entities/device_sensor_data.entity";

export interface IDeviceSensorDataRepository extends ITransactionalRepository<DeviceSensorDataEntity> {
}
