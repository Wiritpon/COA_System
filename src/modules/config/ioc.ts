import Elysia from "elysia";
import pgClient from "../../common/persistents/pgClient";
import { ConfigPgRepository } from "./persistents/pg/repositories/config.pg.repository";

export const ConfigIoC = new Elysia()
    .decorate("configRepository", new ConfigPgRepository(pgClient));
