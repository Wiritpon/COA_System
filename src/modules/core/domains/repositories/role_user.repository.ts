import { LibSQLDatabase } from "drizzle-orm/libsql";
import { RoleUserEntity } from "../entities/role_user.entity";
import { RoleEntity } from "../entities/role.entity";
import { AnySqliteTransaction, AnyTransaction } from "../../../../common/persistents/types";


//no soft delete
export interface IRoleUserRepository {
    syncRoles(user_id: number, userSelectedRoles: number[], transaction?: AnyTransaction): Promise<RoleUserEntity[]>;
    findRolesByUserId(id: number, transaction?: AnyTransaction): Promise<RoleEntity[]>;

    create(entity: RoleUserEntity, transaction?: AnyTransaction): Promise<RoleUserEntity>;
    delete(user_id: RoleUserEntity['user_id'], role_id: RoleUserEntity['role_id'], transaction?: AnySqliteTransaction): Promise<RoleUserEntity>;
    findById(user_id: RoleUserEntity['user_id'], role_id: RoleUserEntity['role_id'], transaction?: AnySqliteTransaction): Promise<RoleUserEntity | null>;
    findAll(transaction?: AnyTransaction): Promise<RoleUserEntity[]>;
    findByUserId(user_id: RoleUserEntity['user_id'], transaction?: AnyTransaction): Promise<RoleUserEntity[]>;
    findByRoleId(role_id: RoleUserEntity['role_id'], transaction?: AnyTransaction): Promise<RoleUserEntity[]>;
    deleteByUserId(user_id: RoleUserEntity['user_id'], transaction?: AnyTransaction): Promise<void>;
    deleteByRoleId(role_id: RoleUserEntity['role_id'], transaction?: AnyTransaction): Promise<void>;
}
