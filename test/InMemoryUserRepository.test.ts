import { describe, it, expect, beforeEach } from "bun:test";
import { InMemoryUserRepository } from "../src/modules/core/users/domains/infrastructure/persistence/InMemoryUserRepository";
import { User } from "../src/modules/core/users/domains/types";

describe("InMemoryUserRepository", () => {
    let repository: InMemoryUserRepository;

    beforeEach(() => {
        repository = new InMemoryUserRepository();
    });

    const mockUser: User = {
        id: "1",
        publicId: "pub-1",
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockUser2: User = {
        id: "2",
        publicId: "pub-2",
        username: "anotheruser",
        email: "another@example.com",
        password: "password456",
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    describe("create", () => {
        it("should create and return a user", async () => {
            const created = await repository.create(mockUser);
            expect(created).toEqual(mockUser);
        });
    });

    describe("findById", () => {
        it("should find a user by id", async () => {
            await repository.create(mockUser);
            const found = await repository.findById(mockUser.id);
            expect(found).toEqual(mockUser);
        });

        it("should throw error if user not found", async () => {
            expect(repository.findById("non-existent")).rejects.toThrow("User not found");
        });
    });

    describe("findAll", () => {
        it("should return all users", async () => {
            await repository.create(mockUser);
            await repository.create(mockUser2);
            const all = await repository.findAll();
            expect(all).toHaveLength(2);
            expect(all).toContainEqual(mockUser);
            expect(all).toContainEqual(mockUser2);
        });
    });

    describe("update", () => {
        it("should update an existing user", async () => {
            await repository.create(mockUser);
            const updatedData = { ...mockUser, username: "updatedName" };
            const updated = await repository.update(updatedData);
            expect(updated).toEqual(updatedData);

            const found = await repository.findById(mockUser.id);
            expect(found.username).toBe("updatedName");
        });

        it("should throw error if user to update not found", async () => {
            expect(repository.update(mockUser)).rejects.toThrow("User not found");
        });
    });

    describe("delete", () => {
        it("should delete a user", async () => {
            await repository.create(mockUser);
            await repository.delete(mockUser);
            expect(repository.findById(mockUser.id)).rejects.toThrow("User not found");
        });
    });

    describe("paginate", () => {
        beforeEach(async () => {
            await repository.create(mockUser);
            await repository.create(mockUser2);
        });

        it("should return paginated results", async () => {
            const result = await repository.paginate({ page: 1, limit: 1 });
            expect(result.data).toHaveLength(1);
            expect(result.total).toBe(2);
            expect(result.totalPages).toBe(2);
        });

        it("should filter by exact match (=)", async () => {
            const result = await repository.paginate({
                page: 1, limit: 10,
                filter: [{ key: "username", operator: "=", value: "testuser" }]
            });
            expect(result.data).toHaveLength(1);
            expect(result.data[0].username).toBe("testuser");
        });

        it("should filter by like", async () => {
            const result = await repository.paginate({
                page: 1, limit: 10,
                filter: [{ key: "username", operator: "like", value: "test" }]
            });
            expect(result.data).toHaveLength(1);
            expect(result.data[0].username).toBe("testuser");
        });

        it("should filter by ilike (case insensitive)", async () => {
            const result = await repository.paginate({
                page: 1, limit: 10,
                filter: [{ key: "username", operator: "ilike", value: "TEST" }]
            });
            expect(result.data).toHaveLength(1);
            expect(result.data[0].username).toBe("testuser");
        });

        it("should filter by inequality (!=)", async () => {
            const result = await repository.paginate({
                page: 1, limit: 10,
                filter: [{ key: "username", operator: "!=", value: "testuser" }]
            });
            expect(result.data).toHaveLength(1);
            expect(result.data[0].username).toBe("anotheruser");
        });
    });
});
