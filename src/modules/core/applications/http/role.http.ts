import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";

export const RoleUseCase = new Elysia()
    .use(IoC)
    .decorate("initializeRoles", InitializeRoles({ roleRepository: IoC.decorator.roleRepository }))

export const RoleHttp = () => {

    RoleUseCase.decorator.initializeRoles()

    return new Elysia({
        detail: {
            tags: ['api.roles']
        }
    })
        .use(RoleUseCase)
        .group("/roles", (app) => app
            .get("/", () => "list roles")
            .post("/filter", () => "paginated roles")
            .post("/", () => "create role")
            .put("/:id", () => "update role")
            .delete("/:id", () => "delete role")
        )
}