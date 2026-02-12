import { Elysia, t } from "elysia";
import { PaginateQueryDto } from "../../../../common/types";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";
import { LabMonitorIoC } from "../../ioc";
import { DeviceAggsCreateDTO, DeviceAggsUpdateDTO } from "../dtos/device.dto.aggs";
import { CreateDevice } from "../usecases/devices/createDevice";
import { DeleteDevice } from "../usecases/devices/deleteDevice";
import { GetDevice } from "../usecases/devices/getDevice";
import { PaginateDevice } from "../usecases/devices/paginateDevice";
import { UpdateDevice } from "../usecases/devices/updateDevice";
import { GetDeviceSensorByDeviceName } from "../usecases/devices/getDeviceSensorByDevice";
import cron from "@elysiajs/cron";
import cronstrue from "cronstrue";
import { logger } from "../../../../common/utils/logger";


const DeviceUseCase = new Elysia()
    .use(LabMonitorIoC)
    .decorate("paginateDevice", PaginateDevice({ deviceRepository: LabMonitorIoC.decorator.deviceRepository }))
    .decorate("createDevice", CreateDevice({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository,
        deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository
    }))
    .decorate("getDevice", GetDevice(
        {
            deviceRepository: LabMonitorIoC.decorator.deviceRepository,
            deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository,
            deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository
        }))
    .decorate("updateDevice", UpdateDevice({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceEnvRepository: LabMonitorIoC.decorator.deviceEnvRepository,
        deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository
    }))
    .decorate("deleteDevice", DeleteDevice({ deviceRepository: LabMonitorIoC.decorator.deviceRepository }))
    .decorate("getDeviceSensorByDevice", GetDeviceSensorByDeviceName({
        deviceRepository: LabMonitorIoC.decorator.deviceRepository,
        deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository
    }))


export const DeviceHttp = new Elysia({
    detail: {
        tags: ['api.devices']
    }
})
    .use(AuthMiddleware)
    .use(LabMonitorIoC)
    .use(DeviceUseCase)
    .group("/devices", (app) => app
        .get("", ({ paginateDevice, query }) => paginateDevice({
            page: query.page,
            limit: query.limit,
            filter: query.filter as any,
            sort: query.sort as any,
            withAudit: query.withAudit
        }), {
            query: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("/filter", ({ paginateDevice, body }) => paginateDevice({
            page: body.page,
            limit: body.limit,
            filter: body.filter as any,
            sort: body.sort as any,
            withAudit: body.withAudit
        }), {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", async ({ createDevice, body, user }) => {
            logger.info({ action: 'create_device', device_name: body.name, performed_by: user?.email }, `Creating device ${body.name}`);
            const result = await createDevice({
                dto: body,
                userId: user?.id
            })
            logger.info({ action: 'create_device_success', device_name: body.name, result_id: result.id }, `Device ${body.name} created successfully`);
            return result
        }, {
            body: DeviceAggsCreateDTO,
            permission: ["labmonitor:write"]
        })
        .get("/:id", ({ getDevice, params }) => getDevice({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:read"]
        })

        .get("byName/:name/deviceSensors", ({ getDeviceSensorByDevice, params }) => getDeviceSensorByDevice({
            name: String(params.name)
        }), {
            params: t.Object({
                name: t.String()
            }),
            permission: ["labmonitor:read"]
        })

        .put("/:id", async ({ updateDevice, params, body, user }) => {
            const id = Number(params.id)
            logger.info({ action: 'update_device', target_id: id, device_name: body.name, performed_by: user?.email }, `Updating device ID ${id} (${body.name})`);
            const result = await updateDevice({
                id: id,
                dto: body,
                userId: user?.id
            })
            logger.info({ action: 'update_device_success', target_id: id }, `Device ID ${id} updated successfully`);
            return result
        }, {
            params: t.Object({
                id: t.String()
            }),
            body: DeviceAggsUpdateDTO,
            permission: ["labmonitor:write"]
        })
        .delete("/:id", async ({ deleteDevice, params, user }) => {
            const id = Number(params.id)
            logger.info({ action: 'delete_device', target_id: id, performed_by: user?.email }, `Deleting device ID ${id}`);
            const result = await deleteDevice({
                id: id
            })
            logger.info({ action: 'delete_device_success', target_id: id }, `Device ID ${id} deleted successfully`);
            return result
        }, {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )


