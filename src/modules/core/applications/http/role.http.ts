import { Elysia } from "elysia";
import { PaginateQueryDto, TPaginateQuery } from "../../../../common/types";
import { RoleEntity } from "../../domains/entities/role.entity";
import { CoreIoC } from "../../ioc";
import { RoleWithPermissionsCreateDto, RoleWithPermissionsUpdateDto } from "../dtos/role.aggs.dto";
import { CreateRoleWithPermissions } from "../usecases/roles/createRole";
import { DeleteRole } from "../usecases/roles/deleteRole";
import { GetRoleWithPermissions } from "../usecases/roles/getRole";
import { GetRoles } from "../usecases/roles/getRoles";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { PaginateRole } from "../usecases/roles/paginateRole";
import { UpdateRoleWithPermissions } from "../usecases/roles/updateRole";

import { AuthMiddleware } from "./middlewares/auth.middleware";

export const RoleUseCase = new Elysia()
    .use(CoreIoC)
    .decorate("initializeRoles", InitializeRoles({ roleRepository: CoreIoC.decorator.roleRepository }))
    .decorate("getRoles", GetRoles({ roleRepository: CoreIoC.decorator.roleRepository }))
    .decorate("paginateRole", PaginateRole({ roleRepository: CoreIoC.decorator.roleRepository }))
    .decorate("createRole", CreateRoleWithPermissions({ roleRepository: CoreIoC.decorator.roleRepository, permissionRoleRepository: CoreIoC.decorator.permissionRoleRepository }))
    .decorate("updateRole", UpdateRoleWithPermissions({ roleRepository: CoreIoC.decorator.roleRepository, permissionRoleRepository: CoreIoC.decorator.permissionRoleRepository }))
    .decorate("deleteRole", DeleteRole({ roleRepository: CoreIoC.decorator.roleRepository }))
    .decorate("getRole", GetRoleWithPermissions({ roleRepository: CoreIoC.decorator.roleRepository, permissionRoleRepository: CoreIoC.decorator.permissionRoleRepository }))

RoleUseCase.decorator.initializeRoles()

export const RoleHttp = new Elysia({
    detail: {
        tags: ['api.roles']
    }
})
    .use(RoleUseCase)
    .use(AuthMiddleware)
    .group("/roles", (app) => app
        .get("", ({ getRoles }) => getRoles({}), {
            permission: ["roles:read"]
        })
        .post("/filter", async ({ body, paginateRole }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<RoleEntity>
            const result = await paginateRole(query)
            return result

        }, {
            body: PaginateQueryDto,
            permission: ["roles:read"]
        })
        .get(":id", async ({ params, getRole }) => {
            const id = Number(params.id)
            return await getRole({ id })
        }, {
            permission: ["roles:read"]
        })
        .post("", async ({ body, createRole, user }) => {
            return await createRole({ dto: body, userId: user?.id })
        }, {
            body: RoleWithPermissionsCreateDto,
            permission: ["roles:create"]
        })
        .put(":id", async ({ params, body, updateRole, user }) => {
            const id = Number(params.id)
            return await updateRole({ id, dto: body, userId: user?.id })
        }, {
            body: RoleWithPermissionsUpdateDto,
            permission: ["roles:update"]
        })
        .delete(":id", async ({ params, deleteRole }) => {
            const id = Number(params.id)
            return await deleteRole({ id })
        }, {
            permission: ["roles:delete"]
        })
    )
