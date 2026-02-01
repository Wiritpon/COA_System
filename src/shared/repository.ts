//B = Base Entity
//C = Create Entity

import { BaseEntity } from "./domains/baseEntity";
import { TPaginateQuery, TPaginateResult } from "./types";

//U = Update Entity
export interface IRepository<AnyEntity extends BaseEntity> {

    create(entity: Omit<AnyEntity, keyof BaseEntity>): Promise<AnyEntity>;
    update(id: AnyEntity['id'], entity: Partial<Omit<AnyEntity, keyof BaseEntity>>): Promise<AnyEntity>;
    delete(id: AnyEntity['id']): Promise<AnyEntity>;
    findById(id: AnyEntity['id']): Promise<AnyEntity>;
    findAll(): Promise<AnyEntity[]>;
    paginate(query: TPaginateQuery<AnyEntity>): Promise<TPaginateResult<AnyEntity>>;
}

