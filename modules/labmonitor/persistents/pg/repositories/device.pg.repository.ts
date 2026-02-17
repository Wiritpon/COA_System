import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { DeviceEntity } from "../../../domains/entities/device.entity";
import { IDeviceRepository } from "../../../domains/repositories/device.repository";
import { devices } from "../schema/device.pg.schema";
import { usersTable } from "../../../../../src/modules/core/persistents/pg/schema/user.pg.schema";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { and, eq, isNull, ne } from "drizzle-orm";
import { DEVICE_CONNECTION_STATUS } from "../../../domains/valueObject";
import { differenceInMinutes } from 'date-fns';
import { DeviceWithSensorAndEnv } from "../../../domains/entities/device.aggs";
import { devices_sensors } from "../schema/device_sensor.pg.schema";
import { devices_envs } from "../schema/device_env.pg.schema";
import { DeviceSensorEntity } from "../../../domains/entities/device_sensor.entity";
import { DeviceEnvEntity } from "../../../domains/entities/device_env.entity";

export class DevicePgRepository extends GenericPgTransactionalRepository<DeviceEntity, typeof devices> implements IDeviceRepository {
    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Device", devices, "id", "deletedAt", usersTable);
    }
    async findAllWithAggs(): Promise<DeviceWithSensorAndEnv[]> {
        const rows = await this.db.select().from(devices)
            .leftJoin(devices_sensors, eq(devices.id, devices_sensors.device_id))
            .leftJoin(devices_envs, eq(devices.id, devices_envs.device_id))
            .where(isNull(devices.deletedAt));

        const result = rows.reduce<Record<number, DeviceWithSensorAndEnv>>(
            (acc, row) => {
                const device = row.devices;
                const sensor = row.devices_sensors;
                const env = row.devices_envs;

                if (!acc[device.id]) {
                    acc[device.id] = { ...rowToEntity<DeviceEntity>(device), sensors: [], envs: [] };
                }

                if (sensor) {
                    acc[device.id].sensors.push(rowToEntity<DeviceSensorEntity>(sensor));
                }

                if (env) {
                    acc[device.id].envs.push(rowToEntity<DeviceEnvEntity>(env));
                }

                return acc;
            },
            {}
        );
        return Object.values(result);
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