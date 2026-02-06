import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";
import { GetRoles } from "../usecases/roles/getRoles";
import { PaginateRole } from "../usecases/roles/paginateRole";
import { PaginateQueryDto, TPaginateQuery } from "../../../../common/types";
import { RoleEntity } from "../../domains/entities/role.entity";

export const RoleUseCase = new Elysia()
    .use(IoC)
    .decorate("initializeRoles", InitializeRoles({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("getRoles", GetRoles({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("paginateRole", PaginateRole({ roleRepository: IoC.decorator.roleRepository }))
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
            .post("/", () => "create role")
            .put("/:id", () => "update role")
            .delete("/:id", () => "delete role")
        )
}