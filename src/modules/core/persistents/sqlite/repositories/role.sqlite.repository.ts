import { LibSQLDatabase } from "drizzle-orm/libsql";
import { GenericSqliteTransactionalRepository } from "../../../../../common/repositories/generic.sqlite.repository";
import { RoleEntity } from "../../../domains/entities/role.entity";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { rolesTable } from "../schema/role.sqlite.schema";
import { AnyTransaction } from "../../../../../common/persistents/types";
import { eq } from "drizzle-orm";

export class RoleSqliteRepository extends GenericSqliteTransactionalRepository<RoleEntity, typeof rolesTable> implements IRoleRepository {

    constructor(db: LibSQLDatabase<any>) {
        super(db, "Role", rolesTable, "id", "deletedAt");
    }

    async findByName(name: string, transaction: AnyTransaction): Promise<RoleEntity | null> {
        const result = await this.db.select().from(this.table).where(eq(this.table.name, name)).get();
        if (!result) {
            return null;
        }
        return {
            ...result,
            createdAt: new Date(result.createdAt),
            updatedAt: new Date(result.updatedAt),
            deletedAt: result.deletedAt ? new Date(result.deletedAt) : null,
        };
    }
}
