import { Elysia } from "elysia";
import { InitializeRole } from "../usecases/roles/initializeRole";
import { IoC } from "../../../../ioc";

export const RoleHttp = () => {

    const initializeRole = InitializeRole({ roleRepository: IoC.decorator.roleRepository })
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