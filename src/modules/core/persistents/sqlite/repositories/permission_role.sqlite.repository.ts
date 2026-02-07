import { and, eq } from "drizzle-orm";
import { AnySqliteTransaction, AnyTransaction } from "../../../../../common/persistents/types";
import { PermissionRoleEntity } from "../../../domains/entities/permission_role.entity";
import { IPermissionRoleRepository } from "../../../domains/repositories/permission_role.repository";
import { permissionRoleTable } from "../schema/permission_role.sqlite.schema";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { PermissionEntity } from "../../../domains/entities/permission.entity";
import { permissionsTable } from "../schema/permission.sqlite.schema";

export class PermissionRoleSqliteRepository implements IPermissionRoleRepository {
    constructor(private readonly db: LibSQLDatabase<any>) { }
    async syncPermissions(id: number, permissions: string[] | undefined, transaction: AnySqliteTransaction): Promise<PermissionEntity[]> {
        const client = transaction || this.db;
        await client.delete(permissionRoleTable).where(eq(permissionRoleTable.role_id, id));
        if (permissions) {
            await client.insert(permissionRoleTable).values(permissions.map(permission => ({
                permission_name: permission,
                role_id: id,
            })));
        }
        return this.findPermissionsByRoleId(id, transaction);
    }



    async create(entity: PermissionRoleEntity, transaction?: AnySqliteTransaction): Promise<PermissionRoleEntity> {
        const client = transaction || this.db;
        const [row] = await client.insert(permissionRoleTable).values(entity).returning();
        return row;
    }
    async delete(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction?: AnySqliteTransaction): Promise<PermissionRoleEntity> {
        const client = transaction || this.db;
        const [row] = await client.delete(permissionRoleTable).where(and(eq(permissionRoleTable.permission_name, permission_name), eq(permissionRoleTable.role_id, role_id))).returning();
        if (!row) {
            throw new Error("Permission role not found");
        }
        return row;
    }
    async findById(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction?: AnySqliteTransaction): Promise<PermissionRoleEntity | null> {
        const client = transaction || this.db;
        const [row] = await client.select().from(permissionRoleTable).where(and(eq(permissionRoleTable.permission_name, permission_name), eq(permissionRoleTable.role_id, role_id))).limit(1);
        if (!row) {
            return null;
        }
        return row;
    }
    async findAll(transaction?: AnySqliteTransaction): Promise<PermissionRoleEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable);
        return rows;
    }
    async findByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction?: AnySqliteTransaction): Promise<PermissionRoleEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable).where(eq(permissionRoleTable.permission_name, permission_name));
        return rows;
    }
    async findByRoleId(role_id: PermissionRoleEntity['role_id'], transaction?: AnySqliteTransaction): Promise<PermissionRoleEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable).where(eq(permissionRoleTable.role_id, role_id));
        return rows;
    }
    async deleteByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction?: AnySqliteTransaction): Promise<void> {
        const client = transaction || this.db;
        await client.delete(permissionRoleTable).where(eq(permissionRoleTable.permission_name, permission_name));
    }
    async deleteByRoleId(role_id: PermissionRoleEntity['role_id'], transaction?: AnySqliteTransaction): Promise<void> {
        const client = transaction || this.db;
        await client.delete(permissionRoleTable).where(eq(permissionRoleTable.role_id, role_id));
    }

    async findPermissionsByRoleId(role_id: PermissionRoleEntity["role_id"], transaction?: AnySqliteTransaction): Promise<PermissionEntity[]> {
        const client = transaction || this.db;
        const rows = await client.select().from(permissionRoleTable).innerJoin(permissionsTable, eq(permissionRoleTable.permission_name, permissionsTable.name)).where(eq(permissionRoleTable.role_id, role_id));
        return rows.map(r => {
            return {
                ...r.permissions,
                createdAt: new Date(r.permissions.createdAt),
                updatedAt: new Date(r.permissions.updatedAt),
            } as PermissionEntity
        });
    }
}