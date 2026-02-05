import { describe, it, expect, beforeEach } from "bun:test";
import { RoleMemoryRepository } from "../../src/modules/core/persistents/memory/role.memory.repository";

describe("RoleMemoryRepository", () => {
    let repository: RoleMemoryRepository;

    beforeEach(() => {
        repository = new RoleMemoryRepository();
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
        expect(await repository.findById(999)).toBeNull()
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

    it("should delete a role (soft delete)", async () => {
        const created = await repository.create({
            name: "guest",
            description: "Guest role"
        });

        const deleted = await repository.delete(created.id);
        expect(deleted.deletedAt).toBeDefined();
        expect(deleted.deletedAt).not.toBeNull();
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

        const result = await repository.paginate({
            page: 1, limit: 10,
            filter: [],
            sort: []
        });
        expect(result.data.length).toBe(10);
        expect(result.total).toBe(15);
        expect(result.totalPages).toBe(2);
        expect(result.page).toBe(1);

        const page2 = await repository.paginate({
            page: 2, limit: 10,
            filter: [],
            sort: []
        });
        expect(page2.data.length).toBe(5);
    });

    it("should filter roles in pagination", async () => {
        await repository.create({ name: "admin", description: "admin" });
        await repository.create({ name: "user", description: "user" });

        const result = await repository.paginate({
            page: 1,
            limit: 10,
            filter: [{ key: "name", operator: "=", value: "admin" }],
            sort: []
        });

        expect(result.data.length).toBe(1);
        expect(result.data[0].name).toBe("admin");
    });

    it("should sort roles in pagination", async () => {
        await repository.create({ name: "c_role", description: "c" });
        await repository.create({ name: "a_role", description: "a" });
        await repository.create({ name: "b_role", description: "b" });

        const result = await repository.paginate({
            page: 1,
            limit: 10,
            sort: [{ key: "name", order: "asc" }],
            filter: []
        });

        expect(result.data[0].name).toBe("a_role");
        expect(result.data[1].name).toBe("b_role");
        expect(result.data[2].name).toBe("c_role");
    });

});
