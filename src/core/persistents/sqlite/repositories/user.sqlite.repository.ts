import { LibSQLDatabase } from "drizzle-orm/libsql";
import { GenericSqliteRepository } from "../../../../shared/persistents/sqlite.utils";
import { UserEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";
import { usersTable } from "../schema/user.sqlite.schema";


export class UserSqliteRepository extends GenericSqliteRepository<UserEntity, typeof usersTable> implements IUserRepository {

    constructor(db: LibSQLDatabase<any>) {
        super(db, "User", usersTable, "id", "deletedAt");
    }
}
