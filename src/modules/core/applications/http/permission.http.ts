import { Elysia } from "elysia";
import { IoC } from "../../../../ioc";
import { GetPermissions } from "../usecases/permissions/getPermissions";
import { PaginatePermission } from "../usecases/permissions/paginatePermission";
import { PaginateQueryDto, TPaginateQuery } from "../../../../common/types";
import { PermissionEntity } from "../../domains/entities/permission.entity";
import { CreatePermission } from "../usecases/permissions/createPermission";
import { UpdatePermission } from "../usecases/permissions/updatePermission";
import { DeletePermission } from "../usecases/permissions/deletePermission";
import { GetPermission } from "../usecases/permissions/getPermission";
import { PermissionCreateDto, PermissionUpdateDto } from "../dtos/permission.dto";

export const PermissionUseCase = new Elysia()
    .use(IoC)
    .decorate("getPermissions", GetPermissions({ permissionRepository: IoC.decorator.permissionRepository }))
    .decorate("paginatePermission", PaginatePermission({ permissionRepository: IoC.decorator.permissionRepository }))
    .decorate("createPermission", CreatePermission({ permissionRepository: IoC.decorator.permissionRepository }))
    .decorate("updatePermission", UpdatePermission({ permissionRepository: IoC.decorator.permissionRepository }))
    .decorate("deletePermission", DeletePermission({ permissionRepository: IoC.decorator.permissionRepository }))
    .decorate("getPermission", GetPermission({ permissionRepository: IoC.decorator.permissionRepository }))

export const PermissionHttp = () => {

    return new Elysia({
        detail: {
            tags: ['api.permissions']
        }
    })
        .use(PermissionUseCase)
        .group("/permissions", (app) => app
            .get("", ({ getPermissions }) => getPermissions({}))
            .post("/filter", async ({ body, paginatePermission }) => {
                const query = PaginateQueryDto.parse(body) as TPaginateQuery<PermissionEntity>
                const result = await paginatePermission(query)
                return result

            }, {
                body: PaginateQueryDto
            })
            .get(":name", async ({ params, getPermission }) => {
                const name = params.name
                return await getPermission({ name })
            })
            .post("", async ({ body, createPermission }) => {
                return await createPermission({ dto: body })
            }, {
                body: PermissionCreateDto
            })
            .put(":name", async ({ params, body, updatePermission }) => {
                const name = params.name
                return await updatePermission({ name, dto: body })
            }, {
                body: PermissionUpdateDto
            })
            .delete(":name", async ({ params, deletePermission }) => {
                const name = params.name
                return await deletePermission({ name })
            })
        )
}
