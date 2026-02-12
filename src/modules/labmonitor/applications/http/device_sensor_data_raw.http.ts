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
import { logger } from "../../../../common/utils/logger";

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
    .use(DeviceSensorDataRawUsecase)
    .use(AuthMiddleware)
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
        .post("", async ({ body, user, createDeviceSensorDataRaw }) => {
            logger.info({ action: 'create_raw_sensor_data', device_name: body.device_name, performed_by: user?.email }, `Creating raw sensor data for device ${body.device_name}`);
            const result = await createDeviceSensorDataRaw({
                dto: body,
                userId: user?.id
            })
            logger.info({ action: 'create_raw_sensor_data_success', result_id: result.id }, `Raw sensor data created successfully`);
            return result
        }, {
            body: DeviceSensorDataRawCreateDTO,
            permission: ["labmonitor:ingest"]
        })
        .get("/:id", ({ params, getDeviceSensorDataRaw }) => getDeviceSensorDataRaw({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })
        .put("/:id", async ({ params, body, user, updateDeviceSensorDataRaw }) => {
            const id = Number(params.id)
            logger.info({ action: 'update_raw_sensor_data', target_id: id, performed_by: user?.email }, `Updating raw sensor data ID ${id}`);
            const result = await updateDeviceSensorDataRaw({
                id: id,
                dto: body,
                userId: user?.id
            })
            logger.info({ action: 'update_raw_sensor_data_success', target_id: id }, `Raw sensor data ID ${id} updated successfully`);
            return result
        }, {
            params: t.Object({
                id: t.String()
            }),
            body: DeviceSensorDataRawUpdateDTO,
            permission: ["labmonitor:write"]
        })
        .delete("/:id", async ({ params, deleteDeviceSensorDataRaw, user }) => {
            const id = Number(params.id)
            logger.info({ action: 'delete_raw_sensor_data', target_id: id, performed_by: user?.email }, `Deleting raw sensor data ID ${id}`);
            const result = await deleteDeviceSensorDataRaw({
                id: id
            })
            logger.info({ action: 'delete_raw_sensor_data_success', target_id: id }, `Raw sensor data ID ${id} deleted successfully`);
            return result
        }, {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )
