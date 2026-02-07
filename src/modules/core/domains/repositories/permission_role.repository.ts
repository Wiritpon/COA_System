import { AnyTransaction } from "../../../../common/persistents/types";
import { PermissionEntity } from "../entities/permission.entity";
import { PermissionRoleEntity } from "../entities/permission_role.entity";


//no soft delete
export interface IPermissionRoleRepository {
    syncPermissions(id: number, permissions: string[] | undefined, transaction: AnyTransaction): Promise<PermissionEntity[]>;

    create(entity: PermissionRoleEntity, transaction?: AnyTransaction): Promise<PermissionRoleEntity>;
    delete(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction?: AnyTransaction): Promise<PermissionRoleEntity>;
    findById(permission_name: PermissionRoleEntity['permission_name'], role_id: PermissionRoleEntity['role_id'], transaction?: AnyTransaction): Promise<PermissionRoleEntity | null>;
    findAll(transaction?: AnyTransaction): Promise<PermissionRoleEntity[]>;
    findByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction?: AnyTransaction): Promise<PermissionRoleEntity[]>;
    findByRoleId(role_id: PermissionRoleEntity['role_id'], transaction?: AnyTransaction): Promise<PermissionRoleEntity[]>;
    deleteByPermissionName(permission_name: PermissionRoleEntity['permission_name'], transaction?: AnyTransaction): Promise<void>;
    deleteByRoleId(role_id: PermissionRoleEntity['role_id'], transaction?: AnyTransaction): Promise<void>;

    findPermissionsByRoleId(role_id: PermissionRoleEntity['role_id'], transaction?: AnyTransaction): Promise<PermissionEntity[]>;

}
