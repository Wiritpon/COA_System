import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { RoleSqliteRepository } from "../src/modules/core/persistents/sqlite/repositories/role.sqlite.repository";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { rolesTable } from "../src/modules/core/persistents/sqlite/schema/role.sqlite.schema";
import { sql } from "drizzle-orm";

describe("RoleSqliteRepository", () => {
    let repository: RoleSqliteRepository;
    let db: ReturnType<typeof drizzle>;
    let client: ReturnType<typeof createClient>;

    beforeEach(async () => {
        client = createClient({ url: "file::memory:?cache=shared" });
        db = drizzle(client);

        // Ensure clean state by dropping table if it exists (due to shared cache)
        await db.run(sql`DROP TABLE IF EXISTS roles`);

        // Create table
        await db.run(sql`
            CREATE TABLE IF NOT EXISTS roles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                deleted_at TEXT
            )
        `);

        repository = new RoleSqliteRepository(db);
    });

    afterEach(() => {
        // Closing the client is important, but with cache=shared the DB might persist in memory 
        // until the process exits or all connections close. Explicit DROP in beforeEach handles this.
        client.close();
    });

    it("should create a role", async () => {
        const role = await repository.create({
            name: "admin",
            description: "Administrator role"
        });

        expect(role.id).toBeDefined();
        expect(role.name).toBe("admin");
        expect(role.createdAt).toBeDefined();
        expect(role.updatedAt).toBeDefined();
        expect(role.deletedAt).toBeNull();
    });

    it("should find a role by id", async () => {
        const created = await repository.create({
            name: "user",
            description: "User role"
        });

        const found = await repository.findById(created.id);
        expect(found).toEqual(created);
    });

    it("should throw error if role not found by id", async () => {
        // Updated expectation to match generic repository behavior
        expect(repository.findById(9999)).rejects.toThrow("Role not found");
    });

    it("should update a role", async () => {
        const created = await repository.create({
            name: "editor",
            description: "Editor role"
        });

        const updated = await repository.update(created.id, { description: "Updated Editor role" });
        expect(updated.description).toBe("Updated Editor role");
        expect(updated.name).toBe("editor");
        expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
    });

    it("should throw error if role not found by id for update", async () => {
        expect(repository.update(9999, { description: "Updated Editor role" })).rejects.toThrow("Role not found");
    });

    it("should delete a role (soft delete)", async () => {
        const created = await repository.create({
            name: "guest",
            description: "Guest role"
        });

        const deleted = await repository.delete(created.id);
        expect(deleted.deletedAt).toBeDefined();
        expect(deleted.deletedAt).not.toBeNull();
    });

    it("should throw error if role not found by id for delete", async () => {
        expect(repository.delete(9999)).rejects.toThrow("Role not found");
    });

    it("should find all roles", async () => {
        await repository.create({ name: "role1", description: "d1" });
        await repository.create({ name: "role2", description: "d2" });

        const all = await repository.findAll();
        expect(all.length).toBe(2);
    });

    it("should paginate roles", async () => {
        for (let i = 1; i <= 15; i++) {
            await repository.create({ name: `role${i}`, description: `d${i}` });
        }

        const result = await repository.paginate({ page: 1, limit: 10 });
        expect(result.data.length).toBe(10);
        expect(result.total).toBe(15);
        expect(result.totalPages).toBe(2);
        expect(result.page).toBe(1);

        const page2 = await repository.paginate({ page: 2, limit: 10 });
        expect(page2.data.length).toBe(5);
    });

    it("should filter roles in pagination", async () => {
        await repository.create({ name: "admin", description: "admin" });
        await repository.create({ name: "user", description: "user" });

        const result = await repository.paginate({
            page: 1,
            limit: 10,
            filter: [{ key: "name", operator: "=", value: "admin" }]
        });

        expect(result.data.length).toBe(1);
        expect(result.data[0].name).toBe("admin");
    });
});
