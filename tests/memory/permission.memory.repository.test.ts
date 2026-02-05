import { describe, it, expect, beforeEach } from "bun:test";
import { PermissionMemoryRepository } from "../../src/modules/core/persistents/memory/permission.memory.repository";
import { PermissionEntity } from "../../src/modules/core/domains/entities/permission.entity";

describe("PermissionMemoryRepository", () => {
    let repository: PermissionMemoryRepository;

    beforeEach(() => {
        repository = new PermissionMemoryRepository();
    });

    it("should create a permission", async () => {
        const permission = await repository.create({
            name: "read:users",
            description: "Read users permission"
        });

        expect(permission.name).toBe("read:users");
        expect(permission.createdAt).toBeDefined();
        expect(permission.updatedAt).toBeDefined();
    });

    it("should throw error if permission name already exists", async () => {
        await repository.create({
            name: "read:users",
            description: "Read users permission"
        });

        expect(repository.create({
            name: "read:users",
            description: "Duplicate"
        })).rejects.toThrow("Permission name already exists");
    });

    it("should find a permission by name", async () => {
        await repository.create({
            name: "write:users",
            description: "Write users"
        });

        const found = await repository.findById("write:users");
        expect(found?.name).toBe("write:users");
        expect(found?.description).toBe("Write users");
    });

    it("should throw error if permission not found by name", async () => {
        expect(await repository.findById("non-existent")).toBeNull();
    });

    it("should update a permission", async () => {
        await repository.create({
            name: "update:users",
            description: "Update users"
        });

        const updated = await repository.update("update:users", { description: "Updated description" });
        expect(updated.description).toBe("Updated description");
        expect(updated.updatedAt).toBeDefined();
    });

    it("should throw error if permission not found for update", async () => {
        expect(repository.update("non-existent", { description: "New" })).rejects.toThrow("Permission not found");
    });

    it("should delete a permission", async () => {
        await repository.create({
            name: "delete:users",
            description: "Delete users"
        });

        const deleted = await repository.delete("delete:users");
        expect(deleted.name).toBe("delete:users");

        expect(await repository.findById("delete:users")).toBeNull();
    });

    it("should throw error if permission not found for delete", async () => {
        expect(repository.delete("non-existent")).rejects.toThrow("Permission not found");
    });

    it("should find all permissions", async () => {
        await repository.create({ name: "p1" });
        await repository.create({ name: "p2" });

        const all = await repository.findAll();
        expect(all.length).toBe(2);
    });

    it("should paginate permissions", async () => {
        for (let i = 1; i <= 15; i++) {
            await repository.create({ name: `p${i}` });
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
});
