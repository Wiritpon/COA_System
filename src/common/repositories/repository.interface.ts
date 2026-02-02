
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { BaseEntity } from "../domains/baseEntity";
import { TPaginateQuery, TPaginateResult } from "../types";
import { SQLiteTransaction } from "drizzle-orm/sqlite-core";
import { AnyTransaction } from "../persistents/types";

export interface IRepository<AnyEntity extends BaseEntity> {

    create(entity: Omit<AnyEntity, keyof BaseEntity>): Promise<AnyEntity>;
    update(id: AnyEntity['id'], entity: Partial<Omit<AnyEntity, keyof BaseEntity>>): Promise<AnyEntity>;
    delete(id: AnyEntity['id']): Promise<AnyEntity>;
    findById(id: AnyEntity['id']): Promise<AnyEntity | null>;
    findAll(): Promise<AnyEntity[]>;
    paginate(query: TPaginateQuery<AnyEntity>): Promise<TPaginateResult<AnyEntity>>;
}

export interface ITransactionalRepository<AnyEntity extends BaseEntity> {

    create(entity: Omit<AnyEntity, keyof BaseEntity>, transaction?: AnyTransaction): Promise<AnyEntity>;
    update(id: AnyEntity['id'], entity: Partial<Omit<AnyEntity, keyof BaseEntity>>, transaction?: AnyTransaction): Promise<AnyEntity>;
    delete(id: AnyEntity['id'], transaction?: AnyTransaction): Promise<AnyEntity>;
    findById(id: AnyEntity['id'], transaction?: AnyTransaction): Promise<AnyEntity | null>;
    findAll(transaction?: AnyTransaction): Promise<AnyEntity[]>;
    paginate(query: TPaginateQuery<AnyEntity>, transaction?: AnyTransaction): Promise<TPaginateResult<AnyEntity>>;

    transaction<ANY>(callback: (transaction: AnyTransaction) => Promise<ANY>): Promise<ANY>;

}
