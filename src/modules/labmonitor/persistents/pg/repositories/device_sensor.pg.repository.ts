import { GenericChildPgTransactionalRepository } from "../../../../../common/repositories/pg/generic.child.pg.repository";
import { IDeviceSensorRepository } from "../../../domains/repositories/device_sensor.repository";
import { DeviceSensorEntity } from "../../../domains/entities/device_sensor.entity";
import { devices_sensors } from "../schema/device_sensor.pg.schema";
import { PgDatabase } from "drizzle-orm/pg-core";

export class DeviceSensorPgRepository extends GenericChildPgTransactionalRepository<DeviceSensorEntity, typeof devices_sensors> implements IDeviceSensorRepository {
    constructor(db: PgDatabase<any, any, any>) {
        super(db, "devices_sensors", devices_sensors, "id", "device_id", undefined);
    }
}
