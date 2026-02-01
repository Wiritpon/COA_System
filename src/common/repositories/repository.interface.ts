
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { BaseEntity } from "../domains/baseEntity";
import { TPaginateQuery, TPaginateResult } from "../types";

export interface IRepository<AnyEntity extends BaseEntity> {

    create(entity: Omit<AnyEntity, keyof BaseEntity>): Promise<AnyEntity>;
    update(id: AnyEntity['id'], entity: Partial<Omit<AnyEntity, keyof BaseEntity>>): Promise<AnyEntity>;
    delete(id: AnyEntity['id']): Promise<AnyEntity>;
    findById(id: AnyEntity['id']): Promise<AnyEntity>;
    findAll(): Promise<AnyEntity[]>;
    paginate(query: TPaginateQuery<AnyEntity>): Promise<TPaginateResult<AnyEntity>>;
}

export interface ITransactionalRepository<AnyEntity extends BaseEntity> {

    create(entity: Omit<AnyEntity, keyof BaseEntity>, transaction?: LibSQLDatabase<any>): Promise<AnyEntity>;
    update(id: AnyEntity['id'], entity: Partial<Omit<AnyEntity, keyof BaseEntity>>, transaction?: LibSQLDatabase<any>): Promise<AnyEntity>;
    delete(id: AnyEntity['id'], transaction?: LibSQLDatabase<any>): Promise<AnyEntity>;
    findById(id: AnyEntity['id'], transaction?: LibSQLDatabase<any>): Promise<AnyEntity>;
    findAll(transaction?: LibSQLDatabase<any>): Promise<AnyEntity[]>;
    paginate(query: TPaginateQuery<AnyEntity>, transaction?: LibSQLDatabase<any>): Promise<TPaginateResult<AnyEntity>>;
}
