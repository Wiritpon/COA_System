import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { DeviceSensorDataEntity } from "../../../domains/entities/device_sensor_data.entity";
import { IDeviceSensorDataRepository } from "../../../domains/repositories/device_sensor_data.repository";
import { devices_sensors_data } from "../schema/device_sensor_data.pg.schema";
import { PgDatabase } from "drizzle-orm/pg-core";

export class DeviceSensorDataPgRepository extends GenericPgTransactionalRepository<DeviceSensorDataEntity, typeof devices_sensors_data> implements IDeviceSensorDataRepository {
    constructor(db: PgDatabase<any, any, any>) {
        super(db, "devices_sensors_data", devices_sensors_data, "id", "deletedAt");
    }
}
