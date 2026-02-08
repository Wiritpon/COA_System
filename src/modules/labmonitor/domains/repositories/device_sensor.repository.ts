import { ITransactionalChildTableRepository } from "../../../../common/repositories/repository.interface";
import { DeviceSensorEntity } from "../entities/device_sensor.entity";

export interface IDeviceSensorRepository extends ITransactionalChildTableRepository<DeviceSensorEntity> {

}
