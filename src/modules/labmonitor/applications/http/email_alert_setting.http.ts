import { Elysia, t } from "elysia";
import { LabMonitorIoC } from "../../ioc";
import { CreateEmailAlertSetting } from "../usecases/emailAlertSettings/createEmailAlertSetting";
import { UpdateEmailAlertSetting } from "../usecases/emailAlertSettings/updateEmailAlertSetting";
import { DeleteEmailAlertSetting } from "../usecases/emailAlertSettings/deleteEmailAlertSetting";
import { GetEmailAlertSetting } from "../usecases/emailAlertSettings/getEmailAlertSetting";
import { PaginateEmailAlertSetting } from "../usecases/emailAlertSettings/paginateEmailAlertSetting";
import { PaginateQueryDto } from "../../../../common/types";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";
import { EmailAlertSettingCreateDto, EmailAlertSettingUpdateDto } from "../dtos/email_alert_setting.dto";

export const EmailAlertSettingUseCase = new Elysia()
    .use(LabMonitorIoC)
    .decorate("createEmailAlertSetting", CreateEmailAlertSetting({
        emailAlertSettingRepository: LabMonitorIoC.decorator.emailAlertSettingRepository
    }))
    .decorate("updateEmailAlertSetting", UpdateEmailAlertSetting({
        emailAlertSettingRepository: LabMonitorIoC.decorator.emailAlertSettingRepository
    }))
    .decorate("deleteEmailAlertSetting", DeleteEmailAlertSetting({
        emailAlertSettingRepository: LabMonitorIoC.decorator.emailAlertSettingRepository
    }))
    .decorate("getEmailAlertSetting", GetEmailAlertSetting({
        emailAlertSettingRepository: LabMonitorIoC.decorator.emailAlertSettingRepository
    }))
    .decorate("paginateEmailAlertSetting", PaginateEmailAlertSetting({
        emailAlertSettingRepository: LabMonitorIoC.decorator.emailAlertSettingRepository
    }));

export const EmailAlertSettingHttp = new Elysia({
    detail: {
        tags: ['labmonitor.email_alert_settings']
    }
})
    .use(EmailAlertSettingUseCase)
    .group("/email-alert-settings", (app) => app
        .use(AuthMiddleware)
        .post("/filter", async ({ body, paginateEmailAlertSetting }) => {
            return await paginateEmailAlertSetting({
                page: body.page,
                limit: body.limit,
                filter: body.filter as any,
                sort: body.sort as any,
                withAudit: body.withAudit
            });
        }, {
            body: PaginateQueryDto,
            permission: ["labmonitor:read"]
        })
        .post("", async ({ body, createEmailAlertSetting, user }) => {
            return await createEmailAlertSetting({
                dto: body,
                userId: user?.id
            });
        }, {
            body: EmailAlertSettingCreateDto,
            permission: ["labmonitor:create"]
        })
        .get("/:id", async ({ params, getEmailAlertSetting }) => {
            return await getEmailAlertSetting({ id: Number(params.id) });
        }, {
            permission: ["labmonitor:read"]
        })
        .patch("/:id", async ({ params, body, updateEmailAlertSetting, user }) => {
            return await updateEmailAlertSetting({
                id: Number(params.id),
                dto: body,
                userId: user?.id
            });
        }, {
            body: EmailAlertSettingUpdateDto,
            permission: ["labmonitor:update"]
        })
        .delete("/:id", async ({ params, deleteEmailAlertSetting }) => {
            return await deleteEmailAlertSetting({
                id: Number(params.id)
            });
        }, {
            permission: ["labmonitor:delete"]
        })
    );
