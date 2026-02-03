import { Elysia } from "elysia";
import { staticPlugin } from '@elysiajs/static'
import { join } from "path"
import { readFileSync } from "fs";
import { IoC } from "./ioc";
import { RoleHttp } from "./modules/core/applications/http/role.http";

const indexHtml = readFileSync(join(import.meta.dir, "public/index.html"), "utf-8");

const api = new Elysia({ prefix: "/api" })
  .use(IoC)
  .use(RoleHttp())
  .get("", () => "hello world")

const app = new Elysia()
  .use(api)
  .use(await staticPlugin({
    prefix: "/*",
    assets: join(import.meta.dir, "public")
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
);