import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../common/repositories/generic.pg.repository";
import { DeviceEntity } from "../../../domains/entities/device.entity";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { devices } from "../schema/device.pg.schema";
import { usersTable } from "../../../../core/persistents/pg/schema/user.pg.schema";

export class DevicePgRepository extends GenericPgTransactionalRepository<DeviceEntity, typeof devices> implements IDeviceRepository {
    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Device", devices, "id", "deletedAt", usersTable);
    }
}