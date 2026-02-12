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
import { logger } from "../../../../common/utils/logger";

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
        .post("", async ({ body, user, createData }) => {
            logger.info({ action: 'create_sensor_data', device_name: body.device_name, sensor_id: body.sensor_id, performed_by: user?.email }, `Creating sensor data for ${body.device_name}`);
            const result = await createData({
                dto: body,
                userId: user?.id
            })
            logger.info({ action: 'create_sensor_data_success', result_id: result.id }, `Sensor data created successfully`);
            return result
        }, {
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
        .put("/:id", async ({ params, body, user, updateData }) => {
            const id = Number(params.id)
            logger.info({ action: 'update_sensor_data', target_id: id, performed_by: user?.email }, `Updating sensor data ID ${id}`);
            const result = await updateData({
                id: id,
                dto: body,
                userId: user?.id
            })
            logger.info({ action: 'update_sensor_data_success', target_id: id }, `Sensor data ID ${id} updated successfully`);
            return result
        }, {
            params: t.Object({
                id: t.String()
            }),
            body: DeviceSensorDataUpdateDTO,
            permission: ["labmonitor:write"]
        })
        .delete("/:id", async ({ params, deleteData, user }) => {
            const id = Number(params.id)
            logger.info({ action: 'delete_sensor_data', target_id: id, performed_by: user?.email }, `Deleting sensor data ID ${id}`);
            const result = await deleteData({
                id: id
            })
            logger.info({ action: 'delete_sensor_data_success', target_id: id }, `Sensor data ID ${id} deleted successfully`);
            return result
        }, {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
