import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../common/repositories/generic.pg.repository";
import { DeviceEntity } from "../../../domains/entities/device.entity";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { devices } from "../schema/device.pg.schema";
import { usersTable } from "../../../../core/persistents/pg/schema/user.pg.schema";
import { AnyPgTransaction } from "../../../../../common/persistents/types";
import { rowToEntity } from "../../../../../common/repositories/mapper";
import { eq } from "drizzle-orm";

export class DevicePgRepository extends GenericPgTransactionalRepository<DeviceEntity, typeof devices> implements IDeviceRepository {
    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Device", devices, "id", "deletedAt", usersTable);
    }
    async findByName({ name, transaction }: { name: string, transaction?: AnyPgTransaction }): Promise<DeviceEntity> {
        let result = await this.db.select().from(devices).where(eq(devices.name, name)).limit(1)

        return rowToEntity<DeviceEntity>(result[0])
    }
}