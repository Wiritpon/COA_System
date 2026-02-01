import { LibSQLDatabase } from "drizzle-orm/libsql";
import { GenericSqliteTransactionalRepository } from "../../../../../common/repositories/generic.sqlite.repository";
import { UserEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";
import { usersTable } from "../schema/user.sqlite.schema";


export class UserSqliteRepository extends GenericSqliteTransactionalRepository<UserEntity, typeof usersTable> implements IUserRepository {

    constructor(db: LibSQLDatabase<any>) {
        super(db, "User", usersTable, "id", "deletedAt");
    }
}
