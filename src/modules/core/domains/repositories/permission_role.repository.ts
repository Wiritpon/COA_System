import { LibSQLDatabase } from "drizzle-orm/libsql";
import { PermissionRoleEntity } from "../entities/permission_role.entity";


//no soft delete
export interface IPermissionRoleRepository {

    create(entity: PermissionRoleEntity, transaction: LibSQLDatabase): Promise<PermissionRoleEntity>;
    delete(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase): Promise<PermissionRoleEntity>;
    findById(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase): Promise<PermissionRoleEntity | null>;
    findAll(transaction: LibSQLDatabase): Promise<PermissionRoleEntity[]>;
    findByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction: LibSQLDatabase): Promise<PermissionRoleEntity[]>;
    findByRoleId(role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase): Promise<PermissionRoleEntity[]>;
    deleteByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction: LibSQLDatabase): Promise<void>;
    deleteByRoleId(role_id: PermissionRoleEntity['role_id'], transaction: LibSQLDatabase): Promise<void>;
}
