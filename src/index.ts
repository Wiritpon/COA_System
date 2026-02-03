import { Elysia } from "elysia";
import { staticPlugin } from '@elysiajs/static'
import { join } from "path"
import { readFileSync } from "fs";
import { IoC } from "./ioc";
import { RoleHttp } from "./modules/core/applications/http/role.http";
import { openapi } from '@elysiajs/openapi'
import { UserHttp } from "./modules/core/applications/http/user.http";

const indexHtml = readFileSync(join(import.meta.dir, "public/index.html"), "utf-8");

const api = new Elysia({ prefix: "/api" })
  .use(RoleHttp())
  .use(UserHttp())
  .get("", () => "hello world")

const app = new Elysia()
  .use(api)
  .use(openapi({
    exclude: {
      staticFile: true,
      paths: ["/*", "/*/*"]
    }
  }))
  .use(await staticPlugin({
    prefix: "/*",
    assets: join(import.meta.dir, "public"),
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
);