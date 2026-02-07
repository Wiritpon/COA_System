import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { pushSQLiteSchema } from "drizzle-kit/api";
import { RoleUserSqliteRepository } from "../../src/modules/core/persistents/sqlite/repositories/role_user.sqlite.repository";
import { roleUserTable } from "../../src/modules/core/persistents/sqlite/schema/role_user.sqlite.schema";
import { usersTable } from "../../src/modules/core/persistents/sqlite/schema/user.sqlite.schema";
import { rolesTable } from "../../src/modules/core/persistents/sqlite/schema/role.sqlite.schema";

describe("RoleUserSqliteRepository", () => {
    let repository: RoleUserSqliteRepository;
    let db: ReturnType<typeof drizzle>;
    let client: ReturnType<typeof createClient>;

    beforeEach(async () => {
        client = createClient({ url: ":memory:" });
        db = drizzle(client);

        const schema = { usersTable, rolesTable, roleUserTable };
        const databaseConnection = drizzle(client, { schema });

        const { apply, statementsToExecute } = await pushSQLiteSchema(schema, databaseConnection);

        if (statementsToExecute.length > 0) {
            await apply();
        }

        repository = new RoleUserSqliteRepository(db);
    });

    afterEach(() => {
        client.close();
    });

    const seedData = async () => {
        const user1 = await db.insert(usersTable).values({
            username: "user1",
            email: "user1@example.com",
            password: "password",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }).returning().get();

        const user2 = await db.insert(usersTable).values({
            username: "user2",
            email: "user2@example.com",
            password: "password",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }).returning().get();

        const role1 = await db.insert(rolesTable).values({
            name: "role1",
            description: "Role 1",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }).returning().get();

        const role2 = await db.insert(rolesTable).values({
            name: "role2",
            description: "Role 2",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }).returning().get();

        return { user1: user1 as any, user2: user2 as any, role1: role1 as any, role2: role2 as any };
    };

    it("should create a role user link", async () => {
        const { user1, role1 } = await seedData();
        const created = await repository.create({
            entity: {
                role_id: role1.id,
                user_id: user1.id
            }
        });
        expect(created.role_id).toBe(role1.id);
        expect(created.user_id).toBe(user1.id);
    });

    it("should delete a role user link", async () => {
        const { user1, role1 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        const deleted = await repository.delete({ user_id: user1.id, role_id: role1.id });
        expect(deleted.role_id).toBe(role1.id);
        expect(deleted.user_id).toBe(user1.id);

        expect(await repository.findById({ user_id: user1.id, role_id: role1.id })).toBeNull();
    });

    it("should find a role user link by id", async () => {
        const { user1, role1 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        const found = await repository.findById({ user_id: user1.id, role_id: role1.id });
        expect(found?.role_id).toBe(role1.id);
        expect(found?.user_id).toBe(user1.id);
    });

    it("should find all role user links", async () => {
        const { user1, user2, role1, role2 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        await repository.create({ entity: { role_id: role2.id, user_id: user2.id } });
        const all = await repository.findAll();
        expect(all.length).toBe(2);
    });

    it("should find role user links by user id", async () => {
        const { user1, role1, role2 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        await repository.create({ entity: { role_id: role2.id, user_id: user1.id } });
        const found = await repository.findByUserId({ user_id: user1.id });
        expect(found.length).toBe(2);
    });

    it("should find role user links by role id", async () => {
        const { user1, user2, role1 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        await repository.create({ entity: { role_id: role1.id, user_id: user2.id } });
        const found = await repository.findByRoleId({ role_id: role1.id });
        expect(found.length).toBe(2);
    });

    it("should delete role user links by user id", async () => {
        const { user1, role1, role2 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        await repository.create({ entity: { role_id: role2.id, user_id: user1.id } });
        await repository.deleteByUserId({ user_id: user1.id });
        const found = await repository.findByUserId({ user_id: user1.id });
        expect(found.length).toBe(0);
    });

    it("should delete role user links by role id", async () => {
        const { user1, user2, role1 } = await seedData();
        await repository.create({ entity: { role_id: role1.id, user_id: user1.id } });
        await repository.create({ entity: { role_id: role1.id, user_id: user2.id } });
        await repository.deleteByRoleId({ role_id: role1.id });
        const found = await repository.findByRoleId({ role_id: role1.id });
        expect(found.length).toBe(0);
    });
});
