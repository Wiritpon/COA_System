import { LibSQLDatabase } from "drizzle-orm/libsql";
import { RoleEntity } from "../../../domains/entities/role.entity";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { rolesTable } from "../schema/role.sqlite.schema";
import { GenericSqliteRepository } from "../../../../../common/repositories/generic.sqlite.repository";

export class RoleSqliteRepository extends GenericSqliteRepository<RoleEntity, typeof rolesTable> implements IRoleRepository {

    constructor(db: LibSQLDatabase<any>) {
        super(db, "Role", rolesTable, "id", "deletedAt");
    }
}
