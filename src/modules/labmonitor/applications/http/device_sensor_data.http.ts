import { Elysia, t } from "elysia";
import { PaginateQueryDto } from "../../../../common/types";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";
import { LabMonitorIoC } from "../../ioc";
import { DeviceSensorDataCreateDTO, DeviceSensorDataUpdateDTO } from "../dtos/device_sensor_data.dto";
import { CreateDeviceSensorData } from "../usecases/deviceSensorData/createDeviceSensorData";
import { DeleteDeviceSensorData } from "../usecases/deviceSensorData/deleteDeviceSensorData";
import { GetDeviceSensorData } from "../usecases/deviceSensorData/getDeviceSensorData";
import { PaginateDeviceSensorData } from "../usecases/deviceSensorData/paginateDeviceSensorData";
import { UpdateDeviceSensorData } from "../usecases/deviceSensorData/updateDeviceSensorData";

export const DeviceSensorDataHttp = new Elysia({
    detail: {
        tags: ['api.device-sensor-data']
    }
})
    .use(AuthMiddleware)
    .use(LabMonitorIoC)
    .group("/device-sensor-data", (app) => app
        .get("", ({ query, deviceSensorDataRepository }) => PaginateDeviceSensorData({ deviceSensorDataRepository })({
            page: query.page,
            limit: query.limit,
            filter: query.filter as any,
            sort: query.sort as any,
            withAudit: query.withAudit
        }), {
            query: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("/filter", ({ body, deviceSensorDataRepository }) => PaginateDeviceSensorData({ deviceSensorDataRepository })({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, deviceSensorDataRepository }) => CreateDeviceSensorData({
            deviceSensorDataRepository
        })({
            dto: body,
            userId: user?.id
        }), {
            body: DeviceSensorDataCreateDTO,
            permission: ["labmonitor:write"]
        })
        .get("/:id", ({ params, deviceSensorDataRepository }) => GetDeviceSensorData({
            deviceSensorDataRepository
        })({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })
        .put("/:id", ({ params, body, user, deviceSensorDataRepository }) => UpdateDeviceSensorData({
            deviceSensorDataRepository
        })({
            id: Number(params.id),
            dto: body,
            userId: user?.id
        }), {
            params: t.Object({
                id: t.String()
            }),
            body: DeviceSensorDataUpdateDTO,
            permission: ["labmonitor:write"]
        })
        .delete("/:id", ({ params, deviceSensorDataRepository }) => DeleteDeviceSensorData({
            deviceSensorDataRepository
        })({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
