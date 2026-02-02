import { BaseEntity } from "../../../../common/domains/baseEntity";
import { TPaginateQuery, TPaginateResult } from "../../../../common/types";
import { PermissionEntity } from "../entities/permission.entity";


//no soft delete
export interface IPermissionRepository {

    create(entity: Omit<PermissionEntity, keyof BaseEntity>): Promise<PermissionEntity>;
    update(name: PermissionEntity['name'], entity: Partial<Omit<PermissionEntity, keyof BaseEntity>>): Promise<PermissionEntity>;
    delete(name: PermissionEntity['name']): Promise<PermissionEntity>;
    findById(name: PermissionEntity['name']): Promise<PermissionEntity | null>;
    findAll(): Promise<PermissionEntity[]>;
    paginate(query: TPaginateQuery<PermissionEntity>): Promise<TPaginateResult<PermissionEntity>>;

}
