import Elysia from "elysia";
import sqliteClient from "./common/persistents/sqliteClient";
import { UserSqliteRepository } from "./modules/core/persistents/sqlite/repositories/user.sqlite.repository";
import { RoleSqliteRepository } from "./modules/core/persistents/sqlite/repositories/role.sqlite.repository";
import { PermissionSqliteRepository } from "./modules/core/persistents/sqlite/repositories/permission.sqlite.repository";

export const IoC = new Elysia()
    .decorate("dbClient", sqliteClient)
    .decorate("userRepository", new UserSqliteRepository(sqliteClient))
    .decorate("roleRepository", new RoleSqliteRepository(sqliteClient))
    .decorate("permissionRepository", new PermissionSqliteRepository(sqliteClient))
