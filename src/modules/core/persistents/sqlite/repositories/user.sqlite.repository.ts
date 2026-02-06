import { LibSQLDatabase } from "drizzle-orm/libsql";
import { GenericSqliteTransactionalRepository } from "../../../../../common/repositories/generic.sqlite.repository";
import { UserEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";
import { usersTable } from "../schema/user.sqlite.schema";
import { and, eq, isNull } from "drizzle-orm";


export class UserSqliteRepository extends GenericSqliteTransactionalRepository<UserEntity, typeof usersTable> implements IUserRepository {

    constructor(db: LibSQLDatabase<any>) {
        super(db, "User", usersTable, "id", "deletedAt");
    }

    async findByUsername(username: string, transaction?: any): Promise<UserEntity | null> {
        const client = transaction || this.db;
        const result = await client.select().from(this.table).where(
            and(
                eq(this.table.username, username),
                isNull(this.table.deletedAt)
            )
        ).limit(1);
        return result[0] || null;
    }

    async findByEmail(email: string, transaction?: any): Promise<UserEntity | null> {
        const client = transaction || this.db;
        const result = await client.select().from(this.table)
            .where(and(
                eq(this.table.email, email),
                isNull(this.table.deletedAt)
            )).limit(1);
        return result[0] || null;
    }
}
