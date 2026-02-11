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


const DeviceSensorDataUsecase = new Elysia()
    .use(LabMonitorIoC)
    .decorate("paginateDeviceSensorData", PaginateDeviceSensorData({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))
    .decorate("createDeviceSensorData", CreateDeviceSensorData({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository
    }))
    .decorate("getDeviceSensorData", GetDeviceSensorData({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))
    .decorate("updateDeviceSensorData", UpdateDeviceSensorData({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository
    }))
    .decorate("deleteDeviceSensorData", DeleteDeviceSensorData({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))

export const DeviceSensorDataHttp = new Elysia({
    detail: {
        tags: ['api.device-sensor-data']
    }
})
    .use(AuthMiddleware)
    .use(DeviceSensorDataUsecase)
    .group("/device-sensor-data", (app) => app
        .post("/filter", ({ body, paginateDeviceSensorData }) => paginateDeviceSensorData({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, paginateDeviceSensorData }) => paginateDeviceSensorData({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, createDeviceSensorData }) => createDeviceSensorData({
            dto: body,
            userId: user?.id
        }), {
            body: DeviceSensorDataCreateDTO,
            permission: ["labmonitor:write"]
        })
        .get("/:id", ({ params, getDeviceSensorData }) => getDeviceSensorData({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })
        .put("/:id", ({ params, body, user, updateDeviceSensorData }) => updateDeviceSensorData({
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
        .delete("/:id", ({ params, deleteDeviceSensorData }) => deleteDeviceSensorData({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
