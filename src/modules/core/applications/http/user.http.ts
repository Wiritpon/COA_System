import { Elysia } from "elysia";
import { PaginateQueryDto, TPaginateQuery } from "../../../../common/types";
import { IoC } from "../../../../ioc";
import { UserEntity } from "../../domains/entities/user.entity";
import { GetUserWithRoles } from "../usecases/users/getUser";
import { InitializeSuperadmin } from "../usecases/users/initializeSuperadmin";
import { PaginateUser } from "../usecases/users/paginateUser";
import { UpdateUserWithRoles } from "../usecases/users/updateUser";
import { UserCreateDtoWithRoles, UserUpdateDtoWithRoles } from "../dtos/user.dto";
import z from "zod";
import { CreateUser, CreateUserWithSyncRoles } from "../usecases/users/createUser";
import { DeleteUser } from "../usecases/users/deleteUser";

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
    .decorate('updateUser', UpdateUserWithRoles({
        userRepository: IoC.decorator.userRepository,
        roleRepository: IoC.decorator.roleRepository,
        roleUserRepository: IoC.decorator.roleUserRepository
    }))
    .decorate('createUser', CreateUserWithSyncRoles({
        userRepository: IoC.decorator.userRepository,
        roleUserRepository: IoC.decorator.roleUserRepository
    }))
    .decorate('deleteUser', DeleteUser({
        userRepository: IoC.decorator.userRepository,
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
            .post("", async ({ body, createUser }) => {
                const user = await createUser({
                    dto: body
                })
                return user
            }, {
                body: UserCreateDtoWithRoles
            })
            .put(":id", async ({ params, body, updateUser }) => {
                const id = Number(params.id)
                console.log(body)
                const user = await updateUser({
                    id: id,
                    userUpdateDtoWithRoles: {
                        ...body,
                        password: body.password ?? '',
                        password_confirmation: body.password_confirmation ?? '',
                        roles: body.roles
                    }
                })
                return user
            }, {
                body: UserUpdateDtoWithRoles
            })
            .delete(":id", async ({ params, deleteUser }) => {
                const id = Number(params.id)
                const user = await deleteUser({ id })
                return user
            })
        )
}