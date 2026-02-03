import { Elysia } from "elysia";
import { InitializeRoles } from "../usecases/roles/initializeRoles";
import { IoC } from "../../../../ioc";

export const RoleHttp = () => {

    const initializeRole = InitializeRoles({ roleRepository: IoC.decorator.roleRepository })
    initializeRole()

    return new Elysia()
        .group("/roles", (app) => app
            .get("/", () => "list roles")
            .post("/filter", () => "paginated roles")
            .post("/", () => "create role")
            .put("/:id", () => "update role")
            .delete("/:id", () => "delete role")
        )
}