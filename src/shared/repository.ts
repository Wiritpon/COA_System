import { TFilterQuery, TPaginateQuery, TPaginateResult, TSortQuery } from "./types";

export interface IRepository<T> {
    create(entity: T): Promise<T>;
    update(entity: T): Promise<T>;
    delete(entity: T): Promise<T>;
    findById(id: string): Promise<T>;
    findAll(): Promise<T[]>;

    paginate(query: TPaginateQuery<T>): Promise<TPaginateResult<T>>;

}

export abstract class AbstractRepository<T> implements IRepository<T> {
    abstract create(entity: T): Promise<T>;
    abstract update(entity: T): Promise<T>;
    abstract delete(entity: T): Promise<T>;
    abstract findById(id: string): Promise<T>;
    abstract findAll(): Promise<T[]>;

    abstract paginate(query: TPaginateQuery<T>): Promise<TPaginateResult<T>>;
}

