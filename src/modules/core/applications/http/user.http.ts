import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";
import { InitializeSuperadmin } from "../usecases/users/initializeSuperadmin";

export const UserUseCase = new Elysia()
    .use(IoC)
    .decorate("initializeSuperadmin", InitializeSuperadmin({
        userRepository: IoC.decorator.userRepository,
        roleRepository: IoC.decorator.roleRepository,
        roleUserRepository: IoC.decorator.roleUserRepository
    }))

export const UserHttp = () => {

    UserUseCase.decorator.initializeSuperadmin()

    return new Elysia({
        detail: {
            tags: ['api.users']
        }
    })
        .use(UserUseCase)
        .group("/users", (app) => app
            .get("/", () => "list users")
            .post("/filter", () => "paginated users")
            .post("/", () => "create user")
            .put("/:id", () => "update user")
            .delete("/:id", () => "delete role")
        )
}