import { createClient } from "@libsql/client";
import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { pushSQLiteSchema } from "drizzle-kit/api";
import { drizzle, LibSQLDatabase } from "drizzle-orm/libsql";
import { CreateUser } from "../../../../src/modules/core/applications/usecases/users/createUser";
import { UserSqliteRepository } from "../../../../src/modules/core/persistents/sqlite/repositories/user.sqlite.repository";
import { usersTable } from "../../../../src/modules/core/persistents/sqlite/schema/user.sqlite.schema";
import { UserCreateDto } from "../../../../src/modules/core/applications/dtos/user.dto";

describe("CreateUser Usecase", () => {
    let db: LibSQLDatabase;
    let client: ReturnType<typeof createClient>;
    let repository: UserSqliteRepository;

    beforeEach(async () => {
        client = createClient({ url: "file::memory:?cache=shared" });
        db = drizzle(client);


        // Use drizzle-kit to push schema
        const { apply, statementsToExecute } = await pushSQLiteSchema({ usersTable }, db);

        if (statementsToExecute.length > 0) {
            await apply();
        }

        repository = new UserSqliteRepository(db);
    });

    afterEach(() => {
        client.close();
    });

    it("should create a user successfully", async () => {
        const createUserValues: UserCreateDto = {
            username: "testuser",
            email: "test@example.com",
            password: "password123",
            password_confirmation: "password123"
        };

        const createUser = await CreateUser({ userRepository: repository });
        const result = await createUser({ userCreateDto: createUserValues });

        expect(result).toBeDefined();
        expect(result.id).toBeDefined();
        expect(result.username).toBe(createUserValues.username);
        expect(result.email).toBe(createUserValues.email);
        expect(result.password).toBe(createUserValues.password);
    });

    it("should fail if passwords do not match", async () => {
        const createUserValues = {
            username: "testuser2",
            email: "test2@example.com",
            password: "password123",
            password_confirmation: "password1234"
        };

        const createUser = await CreateUser({ userRepository: repository });

        // validtion happens inside the usecase execution
        expect(createUser({ userCreateDto: createUserValues as UserCreateDto })).rejects.toThrow();
    });

    it("should fail if username already exists", async () => {
        const user1: UserCreateDto = {
            username: "duplicate_user",
            email: "user1@example.com",
            password: "password123",
            password_confirmation: "password123"
        };

        const createUser = await CreateUser({ userRepository: repository });
        await createUser({ userCreateDto: user1 });

        const user2: UserCreateDto = {
            username: "duplicate_user",
            email: "user2@example.com",
            password: "password123",
            password_confirmation: "password123"
        };

        // Expect it to fail validation
        // The error will be a ZodError wrapped or thrown directly depending on how parsing works
        // The usecase calls `.parseAsync` which throws ZodError
        expect(createUser({ userCreateDto: user2 })).rejects.toThrow();
    })

    it("should fail if email already exists", async () => {
        const user1: UserCreateDto = {
            username: "user_email_1",
            email: "duplicate@example.com",
            password: "password123",
            password_confirmation: "password123"
        };

        const createUser = await CreateUser({ userRepository: repository });
        await createUser({ userCreateDto: user1 });

        const user2: UserCreateDto = {
            username: "user_email_2",
            email: "duplicate@example.com",
            password: "password123",
            password_confirmation: "password123"
        };

        expect(createUser({ userCreateDto: user2 })).rejects.toThrow();
    })
});
