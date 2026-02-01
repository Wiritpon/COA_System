import { eq } from "drizzle-orm";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { TimestampEntity } from "../../../../../common/domains/baseEntity";
import { rowToTimestampEntity, simpleEntityPaginateFunction } from "../../../../../common/repositories/generic.sqlite.repository";
import { TPaginateQuery, TPaginateResult } from "../../../../../common/types";
import { PermissionEntity } from "../../../domains/entities/permission.entity";
import { IPermissionRepository } from "../../../domains/repositories/permission.repository";
import { permissionTable } from "../schema/permission.sqlite.schema";

export class PermissionSqliteRepository implements IPermissionRepository {

    constructor(private readonly db: LibSQLDatabase<any>) {
    }

    async create(entity: Omit<PermissionEntity, keyof TimestampEntity>, transaction?: LibSQLDatabase<any>): Promise<PermissionEntity> {
        const client = transaction || this.db;
        const now = new Date().toISOString();
        const payload = {
            ...entity,
            createdAt: now,
            updatedAt: now,
        };
        const [row] = await client.insert(permissionTable).values(payload).returning();
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async update(name: PermissionEntity["name"], entity: Partial<Omit<PermissionEntity, keyof TimestampEntity>>, transaction?: LibSQLDatabase<any>): Promise<PermissionEntity> {
        const client = transaction || this.db;
        const payload = {
            ...entity,
            updatedAt: new Date().toISOString(),
        };
        const [row] = await client.update(permissionTable).set(payload).where(eq(permissionTable.name, name)).returning();
        if (!row) {
            throw new Error("Permission not found");
        }
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async delete(name: PermissionEntity["name"], transaction?: LibSQLDatabase<any>): Promise<PermissionEntity> {
        const client = transaction || this.db;
        const [row] = await client.delete(permissionTable).where(eq(permissionTable.name, name)).returning();
        if (!row) {
            throw new Error("Permission not found");
        }
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async findById(name: PermissionEntity["name"], transaction?: LibSQLDatabase<any>): Promise<PermissionEntity> {
        const client = transaction || this.db;
        const [row] = await client.select().from(permissionTable).where(eq(permissionTable.name, name)).limit(1);
        if (!row) {
            throw new Error("Permission not found");
        }
        return rowToTimestampEntity(row) as PermissionEntity;
    }

    async findAll(transaction?: LibSQLDatabase<any>): Promise<PermissionEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionTable);
        return rows.map(rowToTimestampEntity) as PermissionEntity[];
    }

    async paginate(query: TPaginateQuery<PermissionEntity>, transaction?: LibSQLDatabase<any>): Promise<TPaginateResult<PermissionEntity>> {
        const client = transaction || this.db;
        const result = await simpleEntityPaginateFunction(client, permissionTable, query);
        return {
            ...result,
            data: result.data.map(rowToTimestampEntity) as PermissionEntity[]
        };
    }
}
