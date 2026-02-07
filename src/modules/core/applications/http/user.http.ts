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

import { AuthMiddleware } from "./middlewares/auth.middleware";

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
    .decorate("updateUser", UpdateUserWithRoles({
        userRepository: IoC.decorator.userRepository,
        roleRepository: IoC.decorator.roleRepository,
        roleUserRepository: IoC.decorator.roleUserRepository
    }))
    .decorate("createUser", CreateUserWithSyncRoles({
        userRepository: IoC.decorator.userRepository,
        roleUserRepository: IoC.decorator.roleUserRepository
    }))
    .decorate("deleteUser", DeleteUser({
        userRepository: IoC.decorator.userRepository,
    }))

UserUseCase.decorator.initializeSuperadmin()

export const UserHttp = new Elysia({
    detail: {
        tags: ['api.users']
    }
})
    .use(UserUseCase)
    .use(AuthMiddleware)
    .group("/users", (app) => app
        .get("", () => "list users", { permission: ["users:read"] })
        .post("/filter", async ({ body, paginateUser }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<UserEntity>
            console.log('query', query);
            const result = await paginateUser(query)
            return result
        }, {
            body: PaginateQueryDto,
            permission: ["users:read"]
        })
        .get(":id", async ({ params, getUser }) => {
            const id = Number(params.id)
            const user = await getUser({ id })
            return user
        }, {
            permission: ["users:read", "role:self"]
        })
        .post("", async ({ body, createUser, user }) => {
            const result = await createUser({
                dto: body,
                userId: user?.id
            })
            return result
        }, {
            body: UserCreateDtoWithRoles,
            permission: ["users:create"]
        })
        .put(":id", async ({ params, body, updateUser, user }) => {
            const id = Number(params.id)
            const result = await updateUser({
                id: id,
                userUpdateDtoWithRoles: {
                    ...body,
                    password: body.password ?? '',
                    password_confirmation: body.password_confirmation ?? '',
                    roles: body.roles
                },
                userId: user?.id
            })
            return result
        }, {
            body: UserUpdateDtoWithRoles,
            permission: ["users:update", "role:self"]
        })
        .delete(":id", async ({ params, deleteUser }) => {
            const id = Number(params.id)
            const user = await deleteUser({ id })
            return user
        }, {
            permission: ["users:delete"]
        })
    )
