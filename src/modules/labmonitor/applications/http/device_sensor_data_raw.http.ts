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

export const DeviceSensorDataRawUsecase = new Elysia()
    .use(LabMonitorIoC)
    .decorate("createDeviceSensorDataRaw", CreateDeviceSensorDataRaw({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository,
        deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository,
        deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository,
        deviceSensorDataRawRepository: LabMonitorIoC.decorator.deviceSensorDataRawRepository,
    }))
    .decorate("deleteDeviceSensorDataRaw", DeleteDeviceSensorDataRaw({
        deviceSensorDataRawRepository: LabMonitorIoC.decorator.deviceSensorDataRawRepository,
    }))
    .decorate("getDeviceSensorDataRaw", GetDeviceSensorDataRaw({
        deviceSensorDataRawRepository: LabMonitorIoC.decorator.deviceSensorDataRawRepository,
    }))
    .decorate("paginateDeviceSensorDataRaw", PaginateDeviceSensorDataRaw({
        deviceSensorDataRawRepository: LabMonitorIoC.decorator.deviceSensorDataRawRepository,
    }))
    .decorate("updateDeviceSensorDataRaw", UpdateDeviceSensorDataRaw({
        deviceSensorDataRawRepository: LabMonitorIoC.decorator.deviceSensorDataRawRepository,
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
    }))


export const DeviceSensorDataRawHttp = new Elysia({
    detail: {
        tags: ['api.device-sensor-data-raw']
    }
})
    .use(AuthMiddleware)
    .use(DeviceSensorDataRawUsecase)
    .group("/device-sensor-data-raw", (app) => app
        .get("", ({ query, paginateDeviceSensorDataRaw }) => paginateDeviceSensorDataRaw({
            page: query.page,
            limit: query.limit,
            filter: query.filter as any,
            sort: query.sort as any,
            withAudit: query.withAudit
        }), {
            query: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("/filter", ({ body, paginateDeviceSensorDataRaw }) => paginateDeviceSensorDataRaw({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, createDeviceSensorDataRaw }) => createDeviceSensorDataRaw({
            dto: body,
            userId: user?.id
        }), {
            body: DeviceSensorDataRawCreateDTO,
            permission: ["guest"]
        })
        .get("/:id", ({ params, getDeviceSensorDataRaw }) => getDeviceSensorDataRaw({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })
        .put("/:id", ({ params, body, user, updateDeviceSensorDataRaw }) => updateDeviceSensorDataRaw({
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
        .delete("/:id", ({ params, deleteDeviceSensorDataRaw }) => deleteDeviceSensorDataRaw({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
