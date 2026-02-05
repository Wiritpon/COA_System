import { LibSQLDatabase } from "drizzle-orm/libsql";
import { RoleUserEntity } from "../entities/role_user.entity";
import { RoleEntity } from "../entities/role.entity";


//no soft delete
export interface IRoleUserRepository {
    findRolesByUserId(id: number): Promise<RoleEntity[]>;

    create(entity: RoleUserEntity, transaction?: LibSQLDatabase): Promise<RoleUserEntity>;
    delete(user_id: RoleUserEntity['user_id'], role_id: RoleUserEntity['role_id'], transaction?: LibSQLDatabase): Promise<RoleUserEntity>;
    findById(user_id: RoleUserEntity['user_id'], role_id: RoleUserEntity['role_id'], transaction?: LibSQLDatabase): Promise<RoleUserEntity | null>;
    findAll(transaction?: LibSQLDatabase): Promise<RoleUserEntity[]>;
    findByUserId(user_id: RoleUserEntity['user_id'], transaction?: LibSQLDatabase): Promise<RoleUserEntity[]>;
    findByRoleId(role_id: RoleUserEntity['role_id'], transaction?: LibSQLDatabase): Promise<RoleUserEntity[]>;
    deleteByUserId(user_id: RoleUserEntity['user_id'], transaction?: LibSQLDatabase): Promise<void>;
    deleteByRoleId(role_id: RoleUserEntity['role_id'], transaction?: LibSQLDatabase): Promise<void>;
}
