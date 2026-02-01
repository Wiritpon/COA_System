import { RoleUserEntity } from "../entities/role_user.entity";


//no soft delete
export interface IRoleUserRepository {

    create(entity: RoleUserEntity): Promise<RoleUserEntity>;
    delete(user_id: RoleUserEntity['user_id'], role_id: RoleUserEntity['role_id']): Promise<RoleUserEntity>;
    findById(user_id: RoleUserEntity['user_id'], role_id: RoleUserEntity['role_id']): Promise<RoleUserEntity>;
    findAll(): Promise<RoleUserEntity[]>;
    findByUserId(user_id: RoleUserEntity['user_id']): Promise<RoleUserEntity[]>;
    findByRoleId(role_id: RoleUserEntity['role_id']): Promise<RoleUserEntity[]>;
    deleteByUserId(user_id: RoleUserEntity['user_id']): Promise<void>;
    deleteByRoleId(role_id: RoleUserEntity['role_id']): Promise<void>;
}
