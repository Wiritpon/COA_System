import { Elysia, status } from "elysia";
import { RoleHttp } from "./modules/core/applications/http/role.http";
import { UserHttp } from "./modules/core/applications/http/user.http";
import { AuthHttp } from "./modules/core/applications/http/auth.http";
import { PermissionHttp } from "./modules/core/applications/http/permission.http";
import { BusinessValidationError, ForbiddenError, UnauthorizedError } from "./common/errors";
import { DeviceHttp } from "./modules/labmonitor/applications/http/device.http";
import { DeviceSensorDataRawHttp } from "./modules/labmonitor/applications/http/device_sensor_data_raw.http";
import { DeviceSensorDataHttp } from "./modules/labmonitor/applications/http/device_sensor_data.http";
import { ConfigHttp } from "./modules/config/applications/http/config.http";
import { EmailAlertSettingHttp } from "./modules/labmonitor/applications/http/email_alert_setting.http";
import { EmailAlertLogHttp } from "./modules/labmonitor/applications/http/email_alert_log.http";
import { LogMiddleware } from "./common/utils/logger";
import { SystemHttp } from "./modules/system/applications/http/system.http";
import { AIHttp } from "./modules/ai/applications/http/ai.http";
import { IS_DEV } from "./server_config";

const api = new Elysia({
    prefix: "/api",
    cookie: {
        httpOnly: true,
        secure: !IS_DEV,
        sameSite: 'lax'
    }
})
    .use(LogMiddleware)
    .error({
        BUSINESS_VALIDATION_ERROR: BusinessValidationError,
        UNAUTHORIZED: UnauthorizedError,
        FORBIDDEN: ForbiddenError
    })
    .onError(({ code, error, set }) => {
        if (code === 'BUSINESS_VALIDATION_ERROR') {
            set.status = 422
            return {
                status: 422,
                name: error.name,
                message: error.message,
                all: error.issues
            }
        }
        if (code === 'UNAUTHORIZED') {
            set.status = 401
            return {
                status: 401,
                name: error.name,
                message: error.message
            }
        }
        if (code === 'FORBIDDEN') {
            set.status = 403
            return {
                status: 403,
                name: error.name,
                message: error.message
            }
        }
    })
    .use(RoleHttp)
    .use(UserHttp)
    .use(AuthHttp)
    .use(PermissionHttp)
    .use(DeviceHttp)
    .use(DeviceSensorDataRawHttp)
    .use(DeviceSensorDataHttp)
    .use(ConfigHttp)
    .use(EmailAlertSettingHttp)
    .use(EmailAlertLogHttp)
    .use(SystemHttp)
    .use(AIHttp)
    .get("/health", () => {
        return {
            status: "online",
            timestamp: new Date().toISOString()
        }
    }, {
        log: false
    })
    .get("", () => "hello world")

export default api

export type Api = typeof api