import { AnyTransaction } from "../../../../common/persistents/types";
import { TimestampEntity } from "../../../../common/domains/baseEntity";
import { TPaginateQuery, TPaginateResult } from "../../../../common/types";
import { PermissionEntity } from "../entities/permission.entity";


//no soft delete
export interface IPermissionRepository {

    create(entity: Omit<PermissionEntity, keyof TimestampEntity>, transaction?: AnyTransaction): Promise<PermissionEntity>;
    update(name: PermissionEntity['name'], entity: Partial<Omit<PermissionEntity, keyof TimestampEntity>>, transaction?: AnyTransaction): Promise<PermissionEntity>;
    delete(name: PermissionEntity['name'], transaction?: AnyTransaction): Promise<PermissionEntity>;
    findById(name: PermissionEntity['name'], transaction?: AnyTransaction): Promise<PermissionEntity | null>;
    findAll(transaction?: AnyTransaction): Promise<PermissionEntity[]>;
    paginate(query: TPaginateQuery<PermissionEntity>, transaction?: AnyTransaction): Promise<TPaginateResult<PermissionEntity>>;

    transaction<ANY>(callback: (transaction: AnyTransaction) => Promise<ANY>): Promise<ANY>;

}
