import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";
import { LoginUseCase } from "../usecases/auth/login";
import { loginDto, loginResponseDto } from "../dtos/auth.dto";
import { CheckUseCase } from "../usecases/auth/check";
import z from "zod";

export const AuthUseCase = new Elysia()
    .use(IoC)
    .decorate("Login", LoginUseCase({
        userRepository: IoC.decorator.userRepository,
        sessionRepository: IoC.decorator.sessionRepository
    }))
    .decorate("Check", CheckUseCase({
        userRepository: IoC.decorator.userRepository,
        sessionRepository: IoC.decorator.sessionRepository
    }))

export const AuthHttp = () => {

    return new Elysia({
        detail: {
            tags: ['api.auth']
        }
    })
        .use(AuthUseCase)
        .group("", (app) => app
            .post("/login", async ({ body, Login, cookie: { user_id, username, email, access_token, refresh_token, expires_at } }) => {
                const result = await Login(body)

                access_token.value = result.session.access_token
                refresh_token.value = result.session.refresh_token
                user_id.value = result.user.id
                username.value = result.user.username
                email.value = result.user.email
                expires_at.value = result.session.expires_at


                return result
            }, {
                body: loginDto,
                response: {
                    200: loginResponseDto,
                    401: z.object({
                        message: z.string()
                    })
                }
            })
        ).group("", (app) => app
            .post('/me', async ({ cookie: { user_id, username, email, access_token, refresh_token, expires_at }, Check }) => {
                return await Check({
                    user_id: Number(user_id.value),
                    username: username.value,
                    email: email.value,
                    access_token: access_token.value,
                    refresh_token: refresh_token.value,
                    expires_at: expires_at.value
                })
            }, {
                cookie: z.object({
                    user_id: z.string(),
                    username: z.string(),
                    email: z.string(),
                    access_token: z.string(),
                    refresh_token: z.string(),
                    expires_at: z.string()
                })
            })
        )
}