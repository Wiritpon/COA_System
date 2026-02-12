import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../common/repositories/generic.pg.repository";
import { DeviceEntity } from "../../../domains/entities/device.entity";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { devices } from "../schema/device.pg.schema";
import { usersTable } from "../../../../core/persistents/pg/schema/user.pg.schema";
import { AnyPgTransaction } from "../../../../../common/persistents/types";
import { rowToEntity } from "../../../../../common/repositories/mapper";
import { and, eq, isNull, ne } from "drizzle-orm";
import { DEVICE_CONNECTION_STATUS } from "../../../domains/valueObject";
import { differenceInMinutes } from 'date-fns';

export class DevicePgRepository extends GenericPgTransactionalRepository<DeviceEntity, typeof devices> implements IDeviceRepository {
    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Device", devices, "id", "deletedAt", usersTable);
    }
    async findByName({ name, transaction }: { name: string, transaction?: AnyPgTransaction }): Promise<DeviceEntity> {
        let result = await this.db.select().from(devices).where(eq(devices.name, name)).limit(1)

        return rowToEntity<DeviceEntity>(result[0])
    }
    async findByToken({ token, transaction }: { token: string, transaction?: AnyPgTransaction }): Promise<DeviceEntity | null> {
        let result = await this.db.select().from(devices).where(eq(devices.token, token)).limit(1)

        return result[0] ? rowToEntity<DeviceEntity>(result[0]) : null
    }
    async healthCheck({ minutes }: { minutes: number }) {
        const list_devices = await this.db.select().from(devices).where(and(isNull(devices.deletedAt), ne(devices.connection_status, DEVICE_CONNECTION_STATUS.OFFLINE)));
        // console.log(list_devices)
        for (const device of list_devices) {
            if (device.connection_status === DEVICE_CONNECTION_STATUS.ONLINE) {
                if (device.last_seen) {
                    // console.log(differenceInMinutes(new Date(), new Date(device.last_seen)), device.name)
                    if (differenceInMinutes(new Date(), new Date(device.last_seen)) > minutes) {
                        await this.db.update(devices).set({
                            connection_status: DEVICE_CONNECTION_STATUS.OFFLINE,
                        }).where(eq(devices.id, device.id));
                    }
                } else {
                    await this.db.update(devices).set({
                        connection_status: DEVICE_CONNECTION_STATUS.OFFLINE,
                    }).where(eq(devices.id, device.id));
                }
            }
        }
    }
}