import { Elysia } from "elysia";
import { GetSystemStatus } from "./applications/usecases/getSystemStatus";

export const SystemIoC = new Elysia({ name: 'SystemIoC' })
    .decorate({
        getSystemStatus: GetSystemStatus({})
    });
