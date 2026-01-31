import { eq } from "drizzle-orm";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { SqliteRepository } from "../../../../../shared/infrastructure/persistence/SqliteRepository";
import { rowToDto } from "../../../../../shared/infrastructure/persistence/utils";
import { BaseUser, UserCreateDto } from "../../domain/entities";
import { IUserRepository } from "../../domain/repository.interface";
import { usersTable } from "./user.sqlite.schema";

export class UserSqliteRepository extends SqliteRepository<BaseUser, UserCreateDto> implements IUserRepository {
    constructor(private readonly sqliteDB: LibSQLDatabase) {
        super(
            "User",
            usersTable,
            usersTable['id'],
            usersTable['deletedAt'],
            sqliteDB,
            BaseUser,
        );
    }

    async findByEmail(email: string): Promise<BaseUser | null> {
        const user = await this.sqliteDB.select().from(usersTable).where(eq(usersTable.email, email)).get();
        if (!user) {
            return null;
        }
        return rowToDto<BaseUser>(user);
    }

    async findByUsername(username: string): Promise<BaseUser | null> {
        const user = await this.sqliteDB.select().from(usersTable).where(eq(usersTable.username, username)).get();
        if (!user) {
            return null;
        }
        return rowToDto<BaseUser>(user);
    }
}