import { LibSQLDatabase } from "drizzle-orm/libsql";
import { IPermissionRoleRepository } from "../../../domains/repositories/permission_role.repository";
import { PermissionRoleEntity } from "../../../domains/entities/permission_role.entity";
import { permissionRoleTable } from "../schema/permission_role.sqlite.schema copy";
import { and, eq } from "drizzle-orm";

export class PermissionRoleSqliteRepository implements IPermissionRoleRepository {
    constructor(private readonly db: LibSQLDatabase<any>) { }

    async create(entity: PermissionRoleEntity, transaction: LibSQLDatabase<any>): Promise<PermissionRoleEntity> {
        const client = transaction || this.db;
        const [row] = await client.insert(permissionRoleTable).values(entity).returning();
        return row;
    }
    async delete(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase<any>): Promise<PermissionRoleEntity> {
        const client = transaction || this.db;
        const [row] = await client.delete(permissionRoleTable).where(and(eq(permissionRoleTable.permission_name, permission_name), eq(permissionRoleTable.role_id, role_id))).returning();
        if (!row) {
            throw new Error("Permission role not found");
        }
        return row;
    }
    async findById(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase<any>): Promise<PermissionRoleEntity | null> {
        const client = transaction || this.db;
        const [row] = await client.select().from(permissionRoleTable).where(and(eq(permissionRoleTable.permission_name, permission_name), eq(permissionRoleTable.role_id, role_id))).limit(1);
        if (!row) {
            return null;
        }
        return row;
    }
    async findAll(transaction: LibSQLDatabase<any>): Promise<PermissionRoleEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable);
        return rows;
    }
    async findByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction: LibSQLDatabase<any>): Promise<PermissionRoleEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable).where(eq(permissionRoleTable.permission_name, permission_name));
        return rows;
    }
    async findByRoleId(role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase<any>): Promise<PermissionRoleEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable).where(eq(permissionRoleTable.role_id, role_id));
        return rows;
    }
    async deleteByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction: LibSQLDatabase<any>): Promise<void> {
        const client = transaction || this.db;
        await client.delete(permissionRoleTable).where(eq(permissionRoleTable.permission_name, permission_name));
    }
    async deleteByRoleId(role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase<any>): Promise<void> {
        const client = transaction || this.db;
        await client.delete(permissionRoleTable).where(eq(permissionRoleTable.role_id, role_id));
    }
}