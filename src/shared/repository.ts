import { BaseCreateEntity, BaseEntity } from "./entities";
import { TPaginateQuery, TPaginateResult } from "./types";

export interface IRepository<
    BaseT extends BaseEntity,
    CreateT extends BaseCreateEntity,
> {
    create(entity: CreateT): Promise<BaseT>;
    update(id: BaseT['id'], entity: Partial<BaseT>): Promise<BaseT>;
    delete(id: BaseT['id']): Promise<BaseT>;
    findById(id: BaseT['id']): Promise<BaseT>;

    findAll(includeSoftDeleted?: boolean): Promise<BaseT[]>;
    paginate(query: TPaginateQuery<BaseT>, includeSoftDeleted?: boolean): Promise<TPaginateResult<BaseT>>;

}

export abstract class AbstractRepository<
    BaseT extends BaseEntity,
    CreateT extends BaseCreateEntity,
> implements IRepository<BaseT, CreateT> {
    abstract create(entity: CreateT): Promise<BaseT>;
    abstract update(id: BaseT['id'], entity: Partial<BaseT>): Promise<BaseT>;
    abstract delete(id: BaseT['id']): Promise<BaseT>;
    abstract findById(id: BaseT['id']): Promise<BaseT>;
    abstract findAll(includeSoftDeleted?: boolean): Promise<BaseT[]>;

    abstract paginate(query: TPaginateQuery<BaseT>, includeSoftDeleted?: boolean): Promise<TPaginateResult<BaseT>>;
}


