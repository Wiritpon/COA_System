import { Elysia } from "elysia";
import { CoreIoC } from "../../ioc";
import { LoginUseCase } from "../usecases/auth/login";
import { loginDto, loginResponseDto } from "../dtos/auth.dto";
import z from "zod";
import { AuthMiddleware } from "./middlewares/auth.middleware";

export const AuthUseCase = new Elysia()
    .use(CoreIoC)
    .decorate("Login", LoginUseCase({
        userRepository: CoreIoC.decorator.userRepository,
        sessionRepository: CoreIoC.decorator.sessionRepository
    }))

export const AuthHttp = new Elysia({
    detail: {
        tags: ['api.auth']
    }
})
    .use(AuthUseCase)
    .use(AuthMiddleware)
    .group("", (app) => app
        .post("/login", async ({ body, Login, cookie: { user_id, username, email, access_token, refresh_token, expires_at } }) => {
            const result = await Login(body)

            access_token.value = result.session.access_token
            refresh_token.value = result.session.refresh_token
            user_id.value = result.user.id.toString()
            username.value = result.user.username
            email.value = result.user.email
            expires_at.value = result.session.expires_at.toString()


            return result
        }, {
            body: loginDto,
            permission: ["guest"],
            response: {
                200: loginResponseDto,
                401: z.object({
                    message: z.string()
                })
            }
        })
    ).group("", (app) => app
        .post('/me', async ({ user, permissions }) => {
            return {
                user,
                permissions
            }
        }, {
            permission: ["anyone"]
        })
    )
