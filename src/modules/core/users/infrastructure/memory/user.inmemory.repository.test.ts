import { describe, expect, it, beforeEach } from "bun:test";
import { InMemoryUserRepository } from "./user.inmemory.repository";
import { UserCreateDto, UserUpdateDto } from "../../domain/entities";

describe("InMemoryUserRepository", () => {
    let repository: InMemoryUserRepository;

    const mockUser: UserCreateDto = {
        username: "testuser",
        email: "test@example.com",
        password: "password123",
        confirm_password: "password123"
    };

    beforeEach(() => {
        repository = new InMemoryUserRepository();
    });

    it("should create a user", async () => {
        const createdUser = await repository.create(mockUser);

        expect(createdUser).toBeDefined();
        expect(createdUser.id).toBeDefined();
        expect(createdUser.username).toBe(mockUser.username);
        expect(createdUser.email).toBe(mockUser.email);
        expect(createdUser.createdAt).toBeDefined();
        expect(createdUser.updatedAt).toBeDefined();
    });

    it("should find a user by id", async () => {
        const createdUser = await repository.create(mockUser);
        const foundUser = await repository.findById(createdUser.id);

        expect(foundUser).toEqual(createdUser);
    });

    it("should find a user by email", async () => {
        const createdUser = await repository.create(mockUser);
        const foundUser = await repository.findByEmail(mockUser.email);

        expect(foundUser).toEqual(createdUser);
    });

    it("should return null if user not found by email", async () => {
        const foundUser = await repository.findByEmail("nonexistent@example.com");
        expect(foundUser).toBeNull();
    });

    it("should find a user by username", async () => {
        const createdUser = await repository.create(mockUser);
        const foundUser = await repository.findByUsername(mockUser.username);

        expect(foundUser).toEqual(createdUser);
    });

    it("should update a user", async () => {
        const createdUser = await repository.create(mockUser);

        const updateData: UserUpdateDto = {
            username: "updateduser",
            email: "updated@example.com",
            password: "newpassword123",
            confirm_password: "newpassword123"
        };

        const updatedUser = await repository.update(createdUser.id, updateData);

        expect(updatedUser.username).toBe(updateData.username);
        expect(updatedUser.email).toBe(updateData.email);
        expect(updatedUser.id).toBe(createdUser.id);

        // Verify changes persist
        const foundUser = await repository.findById(createdUser.id);
        expect(foundUser.username).toBe(updateData.username);
    });

    it("should delete a user", async () => {
        const createdUser = await repository.create(mockUser);

        await repository.delete(createdUser.id);

        // findById stays valid (soft delete) unless we check specific fields or implementation
        // The InMemoryRepository.ts implementation of delete sets deletedAt.
        // And findById throws if not found? 
        // Let's check InMemoryRepository.findById implementation.
        // It simply searches in data: const entity = this.data.find((e) => e.id === id);
        // It does NOT filter by deletedAt by default.

        const deletedUser = await repository.findById(createdUser.id);
        expect(deletedUser.deletedAt).toBeDefined();
        expect(deletedUser.deletedAt).not.toBeNull();

        // findAll filters soft deleted by default
        const allUsers = await repository.findAll();
        expect(allUsers.length).toBe(0);
    });

    it("should paginate users", async () => {
        for (let i = 1; i <= 15; i++) {
            await repository.create({
                ...mockUser,
                username: `user${i}`,
                email: `user${i}@example.com`
            });
        }

        const result = await repository.paginate({
            page: 1,
            limit: 10,
            filter: [],
            sort: []
        });

        expect(result.data.length).toBe(10);
        expect(result.total).toBe(15);
        expect(result.totalPages).toBe(2);

        const page2 = await repository.paginate({
            page: 2,
            limit: 10,
            filter: [],
            sort: []
        });

        expect(page2.data.length).toBe(5);
    });
});
