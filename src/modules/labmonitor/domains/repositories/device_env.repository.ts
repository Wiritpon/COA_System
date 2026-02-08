import { ITransactionalChildTableRepository } from "../../../../common/repositories/repository.interface";
import { DeviceEnvEntity } from "../entities/device_env.entity";

export interface IDeviceEnvRepository extends ITransactionalChildTableRepository<DeviceEnvEntity> {

}