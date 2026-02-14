import { Elysia, t } from "elysia";
import { CreateSocialProvider, DeleteSocialProvider, GetActiveSocialProviders, GetAllSocialProviders, GetSocialProvider, UpdateSocialProvider } from "../usecases/social_provider.usecase";
import { ConfigIoC } from "../../ioc";
import { SocialProviderEntity } from "../../domains/entities/social_provider.entity";

// Setup Dependencies
const socialProviderRepo = ConfigIoC.decorator.socialProviderRepository as any; // Cast to any or helper type if needed to avoid deep type issues temporarily
const createProvider = CreateSocialProvider(socialProviderRepo);
const updateProvider = UpdateSocialProvider(socialProviderRepo);
const deleteProvider = DeleteSocialProvider(socialProviderRepo);
const getProvider = GetSocialProvider(socialProviderRepo);
const getAllProviders = GetAllSocialProviders(socialProviderRepo);

export const socialProviderHttp = new Elysia({ prefix: "/config/social-providers" })
    .get("/", async () => {
        const providers = await getAllProviders();
        return {
            status: 200,
            data: providers
        }
    })
    .get("/:id", async ({ params: { id } }) => {
        const provider = await getProvider(parseInt(id));
        if (!provider) return { status: 404, message: "Provider not found" };
        return {
            status: 200,
            data: provider
        }
    })
    .post("/", async ({ body }) => {
        const newProvider = await createProvider(body as SocialProviderEntity);
        return {
            status: 201,
            data: newProvider,
            message: "Provider created successfully"
        }
    }, {
        body: t.Object({
            provider: t.String(),
            name: t.String(),
            clientId: t.String(),
            clientSecret: t.String(),
            scopes: t.Array(t.String()),
            isActive: t.Boolean(),
            redirectUri: t.Optional(t.String())
        })
    })
    .put("/:id", async ({ params: { id }, body }) => {
        const updated = await updateProvider({ ...body, id: parseInt(id) } as SocialProviderEntity);
        return {
            status: 200,
            data: updated,
            message: "Provider updated successfully"
        }
    }, {
        body: t.Object({
            provider: t.Optional(t.String()),
            name: t.Optional(t.String()),
            clientId: t.Optional(t.String()),
            clientSecret: t.Optional(t.String()),
            scopes: t.Optional(t.Array(t.String())),
            isActive: t.Optional(t.Boolean()),
            redirectUri: t.Optional(t.String())
        })
    })
    .delete("/:id", async ({ params: { id } }) => {
        await deleteProvider(parseInt(id));
        return {
            status: 200,
            message: "Provider deleted successfully"
        }
    });
