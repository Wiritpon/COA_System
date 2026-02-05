import { describe, it, expect, beforeEach } from "bun:test";
import { UserMemoryRepository } from "../../src/modules/core/persistents/memory/user.memory.repository";

describe("UserMemoryRepository", () => {
    let repository: UserMemoryRepository;

    beforeEach(() => {
        repository = new UserMemoryRepository();
    });

    it("should create a user", async () => {
        const user = await repository.create({
            username: "testuser",
            email: "test@example.com",
            password: "password123"
        });

        expect(user.id).toBeDefined();
        expect(user.username).toBe("testuser");
        expect(user.createdAt).toBeDefined();
        expect(user.updatedAt).toBeDefined();
        expect(user.deletedAt).toBeNull();
    });

    it("should find a user by id", async () => {
        const created = await repository.create({
            username: "testuser",
            email: "test@example.com",
            password: "password123"
        });

        const found = await repository.findById(created.id);
        expect(found).toEqual(created);
    });

    it("should throw error if user not found by id", async () => {
        expect(await repository.findById(999)).toBeNull();
    });

    it("should update a user", async () => {
        const created = await repository.create({
            username: "testuser",
            email: "test@example.com",
            password: "password123"
        });

        const updated = await repository.update(created.id, { username: "updateduser" });
        expect(updated.username).toBe("updateduser");
        expect(updated.email).toBe("test@example.com");
        expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());
    });

    it("should delete a user (soft delete)", async () => {
        const created = await repository.create({
            username: "testuser",
            email: "test@example.com",
            password: "password123"
        });

        const deleted = await repository.delete(created.id);
        expect(deleted.deletedAt).toBeDefined();
        expect(deleted.deletedAt).not.toBeNull();
    });

    it("should find all users", async () => {
        await repository.create({ username: "user1", email: "1@e.com", password: "p1" });
        await repository.create({ username: "user2", email: "2@e.com", password: "p2" });

        const all = await repository.findAll();
        expect(all.length).toBe(2);
    });

    it("should paginate users", async () => {
        for (let i = 1; i <= 15; i++) {
            await repository.create({ username: `user${i}`, email: `${i}@e.com`, password: "p" });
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

    it("should filter users in pagination", async () => {
        await repository.create({ username: "alice", email: "alice@e.com", password: "p" });
        await repository.create({ username: "bob", email: "bob@e.com", password: "p" });

        const result = await repository.paginate({
            page: 1,
            limit: 10,
            filter: [{ key: "username", operator: "=", value: "alice" }],
            sort: []
        });

        expect(result.data.length).toBe(1);
        expect(result.data[0].username).toBe("alice");
    });

    it("should sort users in pagination", async () => {
        await repository.create({ username: "c_user", email: "c@e.com", password: "p" });
        await repository.create({ username: "a_user", email: "a@e.com", password: "p" });
        await repository.create({ username: "b_user", email: "b@e.com", password: "p" });

        const result = await repository.paginate({
            page: 1,
            limit: 10,
            sort: [{ key: "username", order: "asc" }],
            filter: []
        });

        expect(result.data[0].username).toBe("a_user");
        expect(result.data[1].username).toBe("b_user");
        expect(result.data[2].username).toBe("c_user");
    });
});
