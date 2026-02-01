import { LibSQLDatabase } from "drizzle-orm/libsql";
import { GenericSqliteRepository } from "../../../../shared/persistents/sqlite.utils";
import { RoleEntity } from "../../../domains/entities/role.entity";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { rolesTable } from "../schema/role.sqlite.schema";

export class RoleSqliteRepository extends GenericSqliteRepository<RoleEntity, typeof rolesTable> implements IRoleRepository {

    constructor(db: LibSQLDatabase<any>) {
        super(db, "Role", rolesTable, "id", "deletedAt");
    }
}
