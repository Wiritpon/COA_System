import { eq } from "drizzle-orm";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { TimestampEntity } from "../../../../../common/domains/baseEntity";
import { rowToTimestampEntity, simpleEntityPaginateFunction } from "../../../../../common/repositories/generic.sqlite.repository";
import { TPaginateQuery, TPaginateResult } from "../../../../../common/types";
import { PermissionEntity } from "../../../domains/entities/permission.entity";
import { IPermissionRepository } from "../../../domains/repositories/permission.repository";
import { permissionsTable } from "../schema/permission.sqlite.schema";
import { AnyTransaction } from "../../../../../common/persistents/types";

export class PermissionSqliteRepository implements IPermissionRepository {

    constructor(private readonly db: LibSQLDatabase<any>) {
    }

    async transaction<ANY>(callback: (transaction: AnyTransaction) => Promise<ANY>): Promise<ANY> {
        return await this.db.transaction(callback) as ANY;
    }

    async create(entity: Omit<PermissionEntity, keyof TimestampEntity>, transaction?: AnyTransaction): Promise<PermissionEntity> {
        const client = (transaction || this.db) as LibSQLDatabase<any>;
        const now = new Date().toISOString();
        const payload = {
            ...entity,
            createdAt: now,
            updatedAt: now,
        };
        const [row] = await client.insert(permissionsTable).values(payload).returning();
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async update(name: PermissionEntity["name"], entity: Partial<Omit<PermissionEntity, keyof TimestampEntity>>, transaction?: AnyTransaction): Promise<PermissionEntity> {
        const client = (transaction || this.db) as LibSQLDatabase<any>;
        const payload = {
            ...entity,
            updatedAt: new Date().toISOString(),
        };
        const [row] = await client.update(permissionsTable).set(payload).where(eq(permissionsTable.name, name)).returning();
        if (!row) {
            throw new Error("Permission not found");
        }
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async delete(name: PermissionEntity["name"], transaction?: AnyTransaction): Promise<PermissionEntity> {
        const client = (transaction || this.db) as LibSQLDatabase<any>;
        const [row] = await client.delete(permissionsTable).where(eq(permissionsTable.name, name)).returning();
        if (!row) {
            throw new Error("Permission not found");
        }
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async findById(name: PermissionEntity["name"], transaction?: AnyTransaction): Promise<PermissionEntity | null> {
        const client = (transaction || this.db) as LibSQLDatabase<any>;
        const [row] = await client.select().from(permissionsTable).where(eq(permissionsTable.name, name)).limit(1);
        if (!row) {
            return null;
        }
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async findAll(transaction?: AnyTransaction): Promise<PermissionEntity[]> {
        const client = (transaction || this.db) as LibSQLDatabase<any>;
        const rows = await client.select().from(permissionsTable);
        return rows.map(rowToTimestampEntity) as PermissionEntity[];
    }

    async paginate(query: TPaginateQuery<PermissionEntity>, transaction?: AnyTransaction): Promise<TPaginateResult<PermissionEntity>> {
        const client = (transaction || this.db) as LibSQLDatabase<any>;
        const result = await simpleEntityPaginateFunction(client, permissionsTable, query);
        return {
            ...result,
            data: result.data.map(rowToTimestampEntity) as PermissionEntity[]
        };
    }
}
