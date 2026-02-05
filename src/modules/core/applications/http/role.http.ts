import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";
import { GetRoles } from "../usecases/roles/getRoles";

export const RoleUseCase = new Elysia()
    .use(IoC)
    .decorate("initializeRoles", InitializeRoles({ roleRepository: IoC.decorator.roleRepository }))
    .decorate("getRoles", GetRoles({ roleRepository: IoC.decorator.roleRepository }))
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
            .post("/filter", () => "paginated roles")
            .post("/", () => "create role")
            .put("/:id", () => "update role")
            .delete("/:id", () => "delete role")
        )
}