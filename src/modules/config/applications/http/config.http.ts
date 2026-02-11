import { Elysia, t } from "elysia";
import { ConfigIoC } from "../../ioc";
import { SaveConfig } from "../usecases/saveConfig";
import { GetConfigByKey } from "../usecases/getConfigByKey";
import { SaveSMTPConfig } from "../usecases/saveSMTPConfig";
import { GetSMTPConfig } from "../usecases/getSMTPConfig";
import { SendTestEmail } from "../usecases/sendTestEmail";
import { ConfigCreateDto } from "../dtos/config.dto";
import { SMTPDto } from "../dtos/smtp.dto";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";

export const ConfigUseCase = new Elysia()
    .use(ConfigIoC)
    .decorate("saveConfig", SaveConfig({
        configRepository: ConfigIoC.decorator.configRepository
    }))
    .decorate("getConfigByKey", GetConfigByKey({
        configRepository: ConfigIoC.decorator.configRepository
    }))
    .decorate("saveSMTPConfig", SaveSMTPConfig({
        configRepository: ConfigIoC.decorator.configRepository
    }))
    .decorate("getSMTPConfig", GetSMTPConfig({
        configRepository: ConfigIoC.decorator.configRepository
    }))
    .decorate("sendTestEmail", SendTestEmail({
        configRepository: ConfigIoC.decorator.configRepository
    }));

export const ConfigHttp = new Elysia({
    detail: {
        tags: ['api.configs']
    }
})
    .use(ConfigUseCase)
    .group("/configs", (app) => app
        .use(AuthMiddleware)
        .post("", async ({ body, saveConfig, user }) => {
            return await saveConfig({
                dto: body,
                userId: user?.id
            });
        }, {
            body: ConfigCreateDto,
            permission: ["system-config:write"]
        })
        .get("/:key", async ({ params, getConfigByKey }) => {
            return await getConfigByKey({ key: params.key });
        }, {
            permission: ["system-config:read"]
        })
        .group("/smtp", (app) => app
            .get("", async ({ getSMTPConfig }) => {
                return await getSMTPConfig();
            }, {
                permission: ["system-config:read"]
            })
            .post("", async ({ body, saveSMTPConfig, user }) => {
                return await saveSMTPConfig({
                    dto: body,
                    userId: user?.id
                });
            }, {
                body: SMTPDto,
                permission: ["system-config:write"]
            })
            .post("/test", async ({ body, sendTestEmail }) => {
                return await sendTestEmail({ to: body.to });
            }, {
                body: t.Object({
                    to: t.String({ format: 'email' })
                }),
                permission: ["system-config:write"]
            })
        )
    );
