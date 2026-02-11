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
import { DeviceSensorDataExcelExport } from "../usecases/deviceSensorData/excelExport";

const DeviceSensorDataUsecase = new Elysia()
    .use(LabMonitorIoC)
    .decorate("paginateData", PaginateDeviceSensorData({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))
    .decorate("excelExport", DeviceSensorDataExcelExport({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))
    .decorate("createData", CreateDeviceSensorData({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository,
        deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository
    }))
    .decorate("getData", GetDeviceSensorData({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))
    .decorate("updateData", UpdateDeviceSensorData({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository
    }))
    .decorate("deleteData", DeleteDeviceSensorData({ deviceSensorDataRepository: LabMonitorIoC.decorator.deviceSensorDataRepository }))

export const DeviceSensorDataHttp = new Elysia({
    detail: {
        tags: ['api.device-sensor-data']
    }
})
    .use(AuthMiddleware)
    .use(DeviceSensorDataUsecase)
    .group("/device-sensor-data", (app) => app
        .post("/filter", ({ body, paginateData }) => paginateData({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, paginateData }) => paginateData({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("export", ({ body, user, excelExport }) => excelExport({
            page: body.page,
            limit: -1,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", ({ body, user, createData }) => createData({
            dto: body,
            userId: user?.id
        }), {
            body: DeviceSensorDataCreateDTO,
            permission: ["labmonitor:write"]
        })
        .get("/:id", ({ params, getData }) => getData({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })
        .put("/:id", ({ params, body, user, updateData }) => updateData({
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
        .delete("/:id", ({ params, deleteData }) => deleteData({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
