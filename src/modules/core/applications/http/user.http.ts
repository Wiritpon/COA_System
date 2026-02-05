import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";
import { InitializeSuperadmin } from "../usecases/users/initializeSuperadmin";
import { PaginateUser } from "../usecases/users/paginateUser";
import { PaginateQueryDto, TPaginateQuery } from "../../../../common/types";
import { UserEntity } from "../../domains/entities/user.entity";
import { GetUser, GetUserWithRoles } from "../usecases/users/getUser";

export const UserUseCase = new Elysia()
    .use(IoC)
    .decorate("initializeSuperadmin", InitializeSuperadmin({
        userRepository: IoC.decorator.userRepository,
        roleRepository: IoC.decorator.roleRepository,
        roleUserRepository: IoC.decorator.roleUserRepository
    }))
    .decorate("paginateUser", PaginateUser({
        userRepository: IoC.decorator.userRepository
    }))
    .decorate("getUser", GetUserWithRoles({
        userRepository: IoC.decorator.userRepository,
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
            .get("", () => "list users")
            .post("/filter", async ({ body, paginateUser }) => {

                const query = PaginateQueryDto.parse(body) as TPaginateQuery<UserEntity>

                const result = await paginateUser(query)
                return result

            }, {
                body: PaginateQueryDto
            })
            .get(":id", async ({ params, getUser }) => {
                const id = Number(params.id)
                const user = await getUser({ id })
                return user
            })
            .post("", () => "create user")
            .put(":id", () => "update user")
            .delete(":id", () => "delete role")
        )
}