import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";
import { GetRoles } from "../usecases/roles/getRoles";
import { PaginateRole } from "../usecases/roles/paginateRole";
import { PaginateQueryDto, TPaginateQuery } from "../../../../common/types";
import { RoleEntity } from "../../domains/entities/role.entity";
import { CreateRole } from "../usecases/roles/createRole";
import { UpdateRole } from "../usecases/roles/updateRole";
import { DeleteRole } from "../usecases/roles/deleteRole";
import { GetRole, GetRoleWithPermissions } from "../usecases/roles/getRole";
import { RoleCreateDto, RoleUpdateDto } from "../dtos/role.dto";

export const RoleUseCase = new Elysia()
    .use(IoC)
    .decorate("initializeRoles", InitializeRoles({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("getRoles", GetRoles({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("paginateRole", PaginateRole({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("createRole", CreateRole({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("updateRole", UpdateRole({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("deleteRole", DeleteRole({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("getRole", GetRoleWithPermissions({ roleRepository: IoC.decorator.roleRepository, permissionRoleRepository: IoC.decorator.permissionRoleRepository }))

export const RoleHttp = () => {

    RoleUseCase.decorator.initializeRoles()

    return new Elysia({
        detail: {
            tags: ['api.roles']
        }
    })
        .use(RoleUseCase)
        .group("/roles", (app) => app
            .get("", ({ getRoles }) => getRoles({}))
            .post("/filter", async ({ body, paginateRole }) => {
                const query = PaginateQueryDto.parse(body) as TPaginateQuery<RoleEntity>
                const result = await paginateRole(query)
                return result

            }, {
                body: PaginateQueryDto
            })
            .get(":id", async ({ params, getRole }) => {
                const id = Number(params.id)
                return await getRole({ id })
            })
            .post("", async ({ body, createRole }) => {
                return await createRole({ dto: body })
            }, {
                body: RoleCreateDto
            })
            .put(":id", async ({ params, body, updateRole }) => {
                const id = Number(params.id)
                return await updateRole({ id, dto: body })
            }, {
                body: RoleUpdateDto
            })
            .delete(":id", async ({ params, deleteRole }) => {
                const id = Number(params.id)
                return await deleteRole({ id })
            })
        )
}