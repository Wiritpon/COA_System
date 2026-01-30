import { BaseCreateEntity, BaseEntity, BaseUpdateEntity } from "./entities";
import { TFilterQuery, TPaginateQuery, TPaginateResult, TSortQuery } from "./types";

export interface IRepository<
    BaseT extends BaseEntity,
    CreateT extends BaseCreateEntity,
    UpdateT extends BaseUpdateEntity
> {
    create(entity: CreateT): Promise<BaseT>;
    update(id: BaseT['id'], entity: UpdateT): Promise<BaseT>;
    delete(id: BaseT['id']): Promise<BaseT>;
    findById(id: BaseT['id']): Promise<BaseT>;

    findAll(includeSoftDeleted?: boolean): Promise<BaseT[]>;
    paginate(query: TPaginateQuery<BaseT>, includeSoftDeleted?: boolean): Promise<TPaginateResult<BaseT>>;

}

export abstract class AbstractRepository<
    BaseT extends BaseEntity,
    CreateT extends BaseCreateEntity,
    UpdateT extends BaseUpdateEntity
> implements IRepository<BaseT, CreateT, UpdateT> {
    abstract create(entity: CreateT): Promise<BaseT>;
    abstract update(id: BaseT['id'], entity: UpdateT): Promise<BaseT>;
    abstract delete(id: BaseT['id']): Promise<BaseT>;
    abstract findById(id: BaseT['id']): Promise<BaseT>;
    abstract findAll(includeSoftDeleted?: boolean): Promise<BaseT[]>;

    abstract paginate(query: TPaginateQuery<BaseT>, includeSoftDeleted?: boolean): Promise<TPaginateResult<BaseT>>;
}
