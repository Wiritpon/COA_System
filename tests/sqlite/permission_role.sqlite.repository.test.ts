import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { PermissionRoleSqliteRepository } from "../../src/modules/core/persistents/sqlite/repositories/permission_role.sqlite.repository";
import { permissionsTable } from "../../src/modules/core/persistents/sqlite/schema/permission.sqlite.schema";
import { rolesTable } from "../../src/modules/core/persistents/sqlite/schema/role.sqlite.schema";
import { pushSQLiteSchema } from "drizzle-kit/api";
import { PermissionSqliteRepository } from "../../src/modules/core/persistents/sqlite/repositories/permission.sqlite.repository";
import { RoleSqliteRepository } from "../../src/modules/core/persistents/sqlite/repositories/role.sqlite.repository";
import { permissionRoleTable } from "../../src/modules/core/persistents/sqlite/schema/permission_role.sqlite.schema";

describe("PermissionRoleSqliteRepository", () => {
    let repository: PermissionRoleSqliteRepository;
    let permissionRepo: PermissionSqliteRepository;
    let roleRepo: RoleSqliteRepository;
    let db: ReturnType<typeof drizzle>;
    let client: ReturnType<typeof createClient>;

    beforeEach(async () => {
        client = createClient({ url: ":memory:" });
        db = drizzle(client);

        const databaseConnection = drizzle(client, { schema: { permissionRoleTable, permissionsTable, rolesTable } });

        // Use drizzle-kit to push schema
        const { apply, statementsToExecute } = await pushSQLiteSchema({ permissionRoleTable, permissionsTable, rolesTable }, databaseConnection);

        if (statementsToExecute.length > 0) {
            await apply();
        }

        repository = new PermissionRoleSqliteRepository(db);
        permissionRepo = new PermissionSqliteRepository(db);
        roleRepo = new RoleSqliteRepository(db);
    });

    afterEach(() => {
        client.close();
    });

    const createPermission = async (name: string = "read:users") => {
        return await permissionRepo.create({
            entity: {
                name,
                description: "Read users",
            }
        });
    }

    const createRole = async (name: string = "admin") => {
        return await roleRepo.create({
            entity: {
                name,
                description: `Description for ${name}`,
            }
        });
    }

    it("should create a permission role", async () => {
        const permission = await createPermission();
        const role = await createRole();

        const permissionRole = await repository.create({
            entity: {
                permission_name: permission.name,
                role_id: role.id
            }
        });

        expect(permissionRole.permission_name).toBe(permission.name);
        expect(permissionRole.role_id).toBe(role.id);
    });

    it("should find a permission role by ids", async () => {
        const permission = await createPermission();
        const role = await createRole();

        await repository.create({
            entity: {
                permission_name: permission.name,
                role_id: role.id
            }
        });

        const found = await repository.findById({ permission_name: permission.name, role_id: role.id });
        expect(found).not.toBeNull();
        expect(found?.permission_name).toBe(permission.name);
        expect(found?.role_id).toBe(role.id);
    });

    it("should return null if permission role not found by ids", async () => {
        const found = await repository.findById({ permission_name: "non-existent", role_id: 9999 });
        expect(found).toBeNull();
    });

    it("should find by permission name", async () => {
        const permission = await createPermission();
        const role1 = await createRole("role1");
        const role2 = await createRole("role2");

        await repository.create({ entity: { permission_name: permission.name, role_id: role1.id } });
        await repository.create({ entity: { permission_name: permission.name, role_id: role2.id } });

        const found = await repository.findByPermissionName({ permission_name: permission.name });
        expect(found.length).toBe(2);
    });

    it("should find by role id", async () => {
        const permission1 = await createPermission("p1");
        const permission2 = await createPermission("p2");
        const role = await createRole();

        await repository.create({ entity: { permission_name: permission1.name, role_id: role.id } });
        await repository.create({ entity: { permission_name: permission2.name, role_id: role.id } });

        const found = await repository.findByRoleId({ role_id: role.id });
        expect(found.length).toBe(2);
    });

    it("should delete a permission role", async () => {
        const permission = await createPermission();
        const role = await createRole();

        await repository.create({
            entity: {
                permission_name: permission.name,
                role_id: role.id
            }
        });

        const deleted = await repository.delete({ permission_name: permission.name, role_id: role.id });
        expect(deleted.permission_name).toBe(permission.name);
        expect(deleted.role_id).toBe(role.id);

        const found = await repository.findById({ permission_name: permission.name, role_id: role.id });
        expect(found).toBeNull();
    });

    it("should throw error if permission role not found for delete", async () => {
        expect(repository.delete({ permission_name: "non-existent", role_id: 9999 })).rejects.toThrow("Permission role not found");
    });

    it("should delete by permission name", async () => {
        const permission = await createPermission();
        const role1 = await createRole("role1");
        const role2 = await createRole("role2");

        await repository.create({ entity: { permission_name: permission.name, role_id: role1.id } });
        await repository.create({ entity: { permission_name: permission.name, role_id: role2.id } });

        await repository.deleteByPermissionName({ permission_name: permission.name });

        const found = await repository.findByPermissionName({ permission_name: permission.name });
        expect(found.length).toBe(0);
    });

    it("should delete by role id", async () => {
        const permission1 = await createPermission("p1");
        const permission2 = await createPermission("p2");
        const role = await createRole();

        await repository.create({ entity: { permission_name: permission1.name, role_id: role.id } });
        await repository.create({ entity: { permission_name: permission2.name, role_id: role.id } });

        await repository.deleteByRoleId({ role_id: role.id });

        const found = await repository.findByRoleId({ role_id: role.id });
        expect(found.length).toBe(0);
    });
});
