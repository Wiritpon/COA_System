import { Elysia, t } from "elysia";
import { ConfigIoC } from "../../ioc";
import { SaveConfig } from "../usecases/saveConfig";
import { GetConfigByKey } from "../usecases/getConfigByKey";
import { SaveSMTPConfig } from "../usecases/saveSMTPConfig";
import { GetSMTPConfig } from "../usecases/getSMTPConfig";
import { SendTestEmail } from "../usecases/sendTestEmail";
import { ConfigCreateDto } from "../dtos/config.dto";
import { SMTPUpdateDto } from "../dtos/smtp.dto";
import { AuthMiddleware } from "../../../core/applications/http/middlewares/auth.middleware";
import { logger } from "../../../../common/utils/logger";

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
            logger.info({ action: 'save_config', config_key: body.key, performed_by: user?.email }, `Saving system config for key: ${body.key}`);
            const result = await saveConfig({
                dto: body,
                userId: user?.id
            });
            logger.info({ action: 'save_config_success', config_key: body.key }, `System config for key: ${body.key} saved successfully`);
            return result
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
                return await getSMTPConfig({ maskPassword: true });
            }, {
                permission: ["system-config:read"]
            })
            .post("", async ({ body, saveSMTPConfig, user }) => {
                logger.info({ action: 'save_smtp_config', performed_by: user?.email }, `Saving SMTP configuration`);
                const result = await saveSMTPConfig({
                    dto: body,
                    userId: user?.id
                });
                logger.info({ action: 'save_smtp_config_success' }, `SMTP configuration saved successfully`);
                return result
            }, {
                body: SMTPUpdateDto,
                permission: ["system-config:write"]
            })
            .post("/test", async ({ body, sendTestEmail, user }) => {
                logger.info({ action: 'send_test_email', to: body.to, performed_by: user?.email }, `Sending test email to: ${body.to}`);
                const result = await sendTestEmail({ to: body.to });
                logger.info({ action: 'send_test_email_success', to: body.to }, `Test email sent successfully to: ${body.to}`);
                return result
            }, {
                body: t.Object({
                    to: t.String({ format: 'email' })
                }),
                permission: ["system-config:write"]
            })
        )
    );
