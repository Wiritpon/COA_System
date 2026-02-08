import { Elysia, t } from "elysia";
import { PaginateQueryDto } from "../../../../common/types";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";
import { LabMonitorIoC } from "../../ioc";
import { DeviceSensorDataRawCreateDTO, DeviceSensorDataRawUpdateDTO } from "../dtos/device_sensor_data_raw.dto";
import { CreateDeviceSensorDataRaw } from "../usecases/deviceSensorDataRaw/createDeviceSensorDataRaw";
import { DeleteDeviceSensorDataRaw } from "../usecases/deviceSensorDataRaw/deleteDeviceSensorDataRaw";
import { GetDeviceSensorDataRaw } from "../usecases/deviceSensorDataRaw/getDeviceSensorDataRaw";
import { PaginateDeviceSensorDataRaw } from "../usecases/deviceSensorDataRaw/paginateDeviceSensorDataRaw";
import { UpdateDeviceSensorDataRaw } from "../usecases/deviceSensorDataRaw/updateDeviceSensorDataRaw";

export const DeviceSensorDataRawHttp = new Elysia({
    detail: {
        tags: ['api.device-sensor-data-raw']
    }
})
    .use(AuthMiddleware)
    .use(LabMonitorIoC)
    .group("/device-sensor-data-raw", (app) => app
        .get("", ({ query, deviceSensorDataRawRepository }) => PaginateDeviceSensorDataRaw({ deviceSensorDataRawRepository })({
            page: query.page,
            limit: query.limit,
            filter: query.filter as any,
            sort: query.sort as any,
            withAudit: query.withAudit
        }), {
            query: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("/filter", ({ body, deviceSensorDataRawRepository }) => PaginateDeviceSensorDataRaw({ deviceSensorDataRawRepository })({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, deviceSensorDataRawRepository, deviceRepository }) => CreateDeviceSensorDataRaw({
            deviceSensorDataRawRepository,
            deviceRepository
        })({
            dto: body,
            userId: user?.id
        }), {
            body: DeviceSensorDataRawCreateDTO,
            permission: ["labmonitor:write"]
        })
        .get("/:id", ({ params, deviceSensorDataRawRepository }) => GetDeviceSensorDataRaw({
            deviceSensorDataRawRepository
        })({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })
        .put("/:id", ({ params, body, user, deviceSensorDataRawRepository, deviceRepository }) => UpdateDeviceSensorDataRaw({
            deviceSensorDataRawRepository,
            deviceRepository
        })({
            id: Number(params.id),
            dto: body,
            userId: user?.id
        }), {
            params: t.Object({
                id: t.String()
            }),
            body: DeviceSensorDataRawUpdateDTO,
            permission: ["labmonitor:write"]
        })
        .delete("/:id", ({ params, deviceSensorDataRawRepository }) => DeleteDeviceSensorDataRaw({
            deviceSensorDataRawRepository
        })({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
