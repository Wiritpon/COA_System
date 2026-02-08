import Elysia from "elysia";
import pgClient from "../../common/persistents/pgClient";
import { DevicePgRepository } from "./persistents/pg/repositories/device.pg.repository";
import { DeviceEnvPgRepository } from "./persistents/pg/repositories/device_env.pg.repository";

export const LabMonitorIoC = new Elysia()
    .decorate("dbClient", pgClient)
    .decorate("deviceRepository", new DevicePgRepository(pgClient))
    .decorate("deviceEnvRepository", new DeviceEnvPgRepository(pgClient))
