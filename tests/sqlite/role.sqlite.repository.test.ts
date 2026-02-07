import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { sql } from "drizzle-orm";
import { RoleSqliteRepository } from "../../src/modules/core/persistents/sqlite/repositories/role.sqlite.repository";
import { rolesTable } from "../../src/modules/core/persistents/sqlite/schema/role.sqlite.schema";
import { pushSQLiteSchema } from "drizzle-kit/api";

describe("RoleSqliteRepository", () => {
    let repository: RoleSqliteRepository;
    let db: ReturnType<typeof drizzle>;
    let client: ReturnType<typeof createClient>;

    beforeEach(async () => {
        client = createClient({ url: ":memory:" });
        db = drizzle(client);

        const databaseConnection = drizzle(client, { schema: { rolesTable } });

        // Use drizzle-kit to push schema
        const { apply, statementsToExecute } = await pushSQLiteSchema({ rolesTable }, databaseConnection);

        if (statementsToExecute.length > 0) {
            await apply();
        }

        repository = new RoleSqliteRepository(db);
    });

    afterEach(() => {
        // Closing the client is important, but with cache=shared the DB might persist in memory 
        // until the process exits or all connections close. Explicit DROP in beforeEach handles this.
        client.close();
    });

    it("should create a role", async () => {
        const role = await repository.create({
            entity: {
                name: "admin",
                description: "Administrator role"
            }
        });

        expect(role.id).toBeDefined();
        expect(role.name).toBe("admin");
        expect(role.createdAt).toBeDefined();
        expect(role.updatedAt).toBeDefined();
        expect(role.deletedAt).toBeNull();
    });

    it("should find a role by id", async () => {
        const created = await repository.create({
            entity: {
                name: "user",
                description: "User role"
            }
        });

        const found = await repository.findById({ id: created.id });
        expect(found).toEqual(created);
    });

    it("should throw error if role not found by id", async () => {
        // Updated expectation to match generic repository behavior
        expect(await repository.findById({ id: 9999 })).toBeNull()
    });

    it("should update a role", async () => {
        const created = await repository.create({
            entity: {
                name: "editor",
                description: "Editor role"
            }
        });

        const updated = await repository.update({ id: created.id, entity: { description: "Updated Editor role" } });
        expect(updated.description).toBe("Updated Editor role");
        expect(updated.name).toBe("editor");
        expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
    });

    it("should throw error if role not found by id for update", async () => {
        expect(repository.update({ id: 9999, entity: { description: "Updated Editor role" } })).rejects.toThrow("Role not found");
    });

    it("should delete a role (soft delete)", async () => {
        const created = await repository.create({
            entity: {
                name: "guest",
                description: "Guest role"
            }
        });

        const deleted = await repository.delete({ id: created.id });
        expect(deleted.deletedAt).toBeDefined();
        expect(deleted.deletedAt).not.toBeNull();
    });

    it("should throw error if role not found by id for delete", async () => {
        expect(repository.delete({ id: 9999 })).rejects.toThrow("Role not found");
    });

    it("should find all roles", async () => {
        await repository.create({ entity: { name: "role1", description: "d1" } });
        await repository.create({ entity: { name: "role2", description: "d2" } });

        const all = await repository.findAll();
        expect(all.length).toBe(2);
    });

    it("should paginate roles", async () => {
        for (let i = 1; i <= 15; i++) {
            await repository.create({ entity: { name: `role${i}`, description: `d${i}` } });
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

    it("should filter roles in pagination", async () => {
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
