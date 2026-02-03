import { Elysia } from "elysia";
import { RoleHttp } from "./modules/core/applications/http/role.http";
import { UserHttp } from "./modules/core/applications/http/user.http";
import { AuthHttp } from "./modules/core/applications/http/auth.http";

const api = new Elysia({ prefix: "/api" })
    .use(RoleHttp())
    .use(UserHttp())
    .use(AuthHttp())
    .get("", () => "hello world")

export default api

export type Api = typeof api