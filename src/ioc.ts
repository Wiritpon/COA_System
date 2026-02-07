import Elysia from "elysia";
import pgClient from "./common/persistents/pgClient";
import { PermissionRolePgRepository } from "./modules/core/persistents/pg/repositories/permission_role.pg.repository";
import { UserPgRepository } from "./modules/core/persistents/pg/repositories/user.pg.repository";
import { RolePgRepository } from "./modules/core/persistents/pg/repositories/role.pg.repository";
import { RoleUserPgRepository } from "./modules/core/persistents/pg/repositories/role_user.pg.repository";
import { PermissionPgRepository } from "./modules/core/persistents/pg/repositories/permission.pg.repository";
import { SessionPgRepository } from "./modules/core/persistents/pg/repositories/session.pg.repository";

import 'dotenv/config'
import { UserSqliteRepository } from "./modules/core/persistents/sqlite/repositories/user.sqlite.repository";
import { RoleSqliteRepository } from "./modules/core/persistents/sqlite/repositories/role.sqlite.repository";
import sqliteClient from "./common/persistents/sqliteClient";
import { RoleUserSqliteRepository } from "./modules/core/persistents/sqlite/repositories/role_user.sqlite.repository";
import { PermissionSqliteRepository } from "./modules/core/persistents/sqlite/repositories/permission.sqlite.repository";
import { PermissionRoleSqliteRepository } from "./modules/core/persistents/sqlite/repositories/permission_role.sqlite.repository";
import { SessionSqliteRepository } from "./modules/core/persistents/sqlite/repositories/session.sqlite.repository";

function createSqliteIoC() {
    return new Elysia()
        .decorate("dbClient", sqliteClient)
        .decorate("userRepository", new UserSqliteRepository(sqliteClient))
        .decorate("roleRepository", new RoleSqliteRepository(sqliteClient))
        .decorate("roleUserRepository", new RoleUserSqliteRepository(sqliteClient))
        .decorate("permissionRepository", new PermissionSqliteRepository(sqliteClient))
        .decorate("permissionRoleRepository", new PermissionRoleSqliteRepository(sqliteClient))
        .decorate("sessionRepository", new SessionSqliteRepository(sqliteClient))
}

function createPgIoC() {
    return new Elysia()
        .decorate("dbClient", pgClient)
        .decorate("userRepository", new UserPgRepository(pgClient))
        .decorate("roleRepository", new RolePgRepository(pgClient))
        .decorate("roleUserRepository", new RoleUserPgRepository(pgClient))
        .decorate("permissionRepository", new PermissionPgRepository(pgClient))
        .decorate("permissionRoleRepository", new PermissionRolePgRepository(pgClient))
        .decorate("sessionRepository", new SessionPgRepository(pgClient))
}

export const IoC = createSqliteIoC();
