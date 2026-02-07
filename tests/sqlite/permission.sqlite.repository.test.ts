
import { createClient } from "@libsql/client";
import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { pushSQLiteSchema } from "drizzle-kit/api";
import { drizzle } from "drizzle-orm/libsql";
import { PermissionSqliteRepository } from "../../src/modules/core/persistents/sqlite/repositories/permission.sqlite.repository";
import { permissionsTable } from "../../src/modules/core/persistents/sqlite/schema/permission.sqlite.schema";

describe("PermissionSqliteRepository", () => {
    let repository: PermissionSqliteRepository;
    let db: ReturnType<typeof drizzle>;
    let client: ReturnType<typeof createClient>;

    beforeEach(async () => {
        client = createClient({ url: ":memory:" });
        db = drizzle(client);

        const databaseConnection = drizzle(client, { schema: { permissionTable: permissionsTable } });

        // Use drizzle-kit to push schema
        const { apply, statementsToExecute } = await pushSQLiteSchema({ permissionTable: permissionsTable }, databaseConnection);

        if (statementsToExecute.length > 0) {
            await apply();
        }

        repository = new PermissionSqliteRepository(db);
    });

    afterEach(() => {
        client.close();
    });

    it("should create a permission", async () => {
        const permission = await repository.create({
            entity: {
                name: "create:user",
                description: "Can create user"
            }
        });

        expect(permission.name).toBe("create:user");
        expect(permission.description).toBe("Can create user");
        expect(permission.createdAt).toBeInstanceOf(Date);
        expect(permission.updatedAt).toBeInstanceOf(Date);
    });

    it("should find a permission by name", async () => {
        const created = await repository.create({
            entity: {
                name: "read:user",
                description: "Can read user"
            }
        });

        const found = await repository.findById({ name: created.name });
        expect(found).toEqual(created);
    });

    it("should return null if permission not found by name", async () => {
        expect(await repository.findById({ name: "unknown" })).toBeNull();
    });

    it("should update a permission", async () => {
        const created = await repository.create({
            entity: {
                name: "update:user",
                description: "Can update user"
            }
        });

        const updated = await repository.update({ name: created.name, entity: { description: "Can update user (edited)" } });
        expect(updated.description).toBe("Can update user (edited)");
        expect(updated.name).toBe("update:user");
        expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
    });

    it("should throw error if permission not found by name for update", async () => {
        // Expecting the update to fail if not found, usually throws or returns null depending on impl. 
        // Based on previous code, update returns result of returning(), if empty array mapToPermissionEntity might fail or previous throws?
        // Actually the `GenericSqliteRepository` throws explicitly. 
        // PermissionSqliteRepository `update` implementation:
        // const row = await this.db.update(...).returning();
        // return rowToTimestampEntity(row[0]);
        // If row[0] is undefined, rowToTimestampEntity might crash or we should expect it to fail.
        // Let's verify generic repo behavior or permission repo implementation again if needed.
        // In permission.sqlite.repository.ts:
        // const row = await this.db.update(...).where(eq(..., name)).returning();
        // return rowToTimestampEntity(row[0]);
        // If row is empty, row[0] is undefined. rowToTimestampEntity throws or returns something? 
        // Actually, rowToTimestampEntity takes `row: any`. `row.createdAt` would throw if row is undefined. 
        // So it will throw. We should probably fix the repo to throw a nice error, but for now test expected behavior (throw).
        expect(repository.update({ name: "unknown", entity: { description: "new desc" } })).rejects.toThrow();
    });

    it("should delete a permission", async () => {
        const created = await repository.create({
            entity: {
                name: "delete:user",
                description: "Can delete user"
            }
        });

        const deleted = await repository.delete({ name: created.name });
        // Permission delete is a HARD delete or SOFT delete?
        // The repository calls `db.delete(...)`. It's a HARD delete based on code: `this.db.delete(permissionTable)`
        // Wait, `PermissionSqliteRepository` `delete` implementation:
        // const row = await this.db.delete(permissionTable).where(...).returning();
        // return rowToTimestampEntity(row[0]);

        expect(deleted.name).toBe("delete:user");

        // Verify it's gone
        expect(await repository.findById({ name: created.name })).toBeNull();
    });

    it("should throw error if permission not found by name for delete", async () => {
        expect(repository.delete({ name: "unknown" })).rejects.toThrow("Permission not found");
    });

    it("should find all permissions", async () => {
        await repository.create({ entity: { name: "p1", description: "d1" } });
        await repository.create({ entity: { name: "p2", description: "d2" } });

        const all = await repository.findAll();
        expect(all.length).toBe(2);
    });

    it("should paginate permissions", async () => {
        for (let i = 1; i <= 15; i++) {
            await repository.create({ entity: { name: `perm${i}`, description: `desc${i}` } });
        }

        const result = await repository.paginate({
            query: {
                page: 1, limit: 10,
                filter: [],
                sort: [],
                withAudit: false,
            }
        });
        expect(result.data.length).toBe(10);
        expect(result.total).toBe(15);
        expect(result.totalPages).toBe(2);
        expect(result.page).toBe(1);

        const page2 = await repository.paginate({
            query: {
                page: 2, limit: 10,
                filter: [],
                sort: [],
                withAudit: false,
            }
        });
        expect(page2.data.length).toBe(5);
    });

    it("should filter permissions in pagination", async () => {
        await repository.create({ entity: { name: "admin", description: "admin" } });
        await repository.create({ entity: { name: "user", description: "user" } });

        const result = await repository.paginate({
            query: {
                page: 1,
                limit: 10,
                filter: [{ key: "name", operator: "=", value: "admin" }],
                sort: [],
                withAudit: false,
            }
        });

        expect(result.data.length).toBe(1);
        expect(result.data[0].name).toBe("admin");
    });
});
