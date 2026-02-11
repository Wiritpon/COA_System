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
        .post("", ({ createDevice, body, user }) => createDevice({
            dto: body,
            userId: user?.id
        }), {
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

        .put("/:id", ({ updateDevice, params, body, user }) => updateDevice({
            id: Number(params.id),
            dto: body,
            userId: user?.id
        }), {
            params: t.Object({
                id: t.String()
            }),
            body: DeviceAggsUpdateDTO,
            permission: ["labmonitor:write"]
        })
        .delete("/:id", ({ deleteDevice, params }) => deleteDevice({
            id: Number(params.id)
        }), {
            params: t.Object({
                id: t.String()
            }),
            permission: ["labmonitor:delete"]
        })
    )



const deviceHealthCheckCronPattern = process.env.DEVICE_HEALTH_CHECK_CRON || '*/5 * * * *'
console.log("Device Health Chceck : " + cronstrue.toString(deviceHealthCheckCronPattern))


const deviceHealthCheckMinutes = Number(process.env.DEVICE_HEALTH_CHECK_MINUTES) || 5
const DeviceCron = new Elysia()
    .use(cron({
        name: 'device_health_check',
        pattern: deviceHealthCheckCronPattern, //every 5 minutes
        run() {

            console.log("Device Health Chceck at : " + new Date().toISOString())
            LabMonitorIoC.decorator.deviceRepository.healthCheck({ minutes: deviceHealthCheckMinutes })
        }
    }))
