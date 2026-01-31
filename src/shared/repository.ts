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


export class GenericMemoryRepository<AnyEntity extends BaseEntity> implements IRepository<AnyEntity> {
    private data: AnyEntity[] = [];
    private nextId = 1;

    async create(entity: Omit<AnyEntity, keyof BaseEntity>): Promise<AnyEntity> {
        const row: AnyEntity = {
            ...entity,
            id: this.nextId++,
            createdAt: new Date(),
            updatedAt: new Date(),
            deletedAt: null
        } as AnyEntity
        this.data.push(row);
        return row;
    }
    async update(id: number, entity: Partial<Omit<AnyEntity, keyof BaseEntity>>): Promise<AnyEntity> {
        const user = this.data.find(user => user.id === id);
        if (!user) {
            throw new Error("User not found");
        }
        let updatedUser: AnyEntity = { ...user };
        updatedUser = { ...updatedUser, ...entity };
        updatedUser.updatedAt = new Date();
        this.data = this.data.map(user => user.id === id ? updatedUser : user);
        return updatedUser;
    }
    async delete(id: number): Promise<AnyEntity> {
        const user = this.data.find(user => user.id === id);
        if (!user) {
            throw new Error("User not found");
        }
        user.deletedAt = new Date();
        this.data = this.data.map(user => user.id === id ? user : user);
        return user;
    }
    async findById(id: number): Promise<AnyEntity> {
        const user = this.data.find(user => user.id === id);
        if (!user) {
            throw new Error("User not found");
        }
        return user;
    }
    async findAll(): Promise<AnyEntity[]> {
        return this.data;
    }
    async paginate(query: TPaginateQuery<AnyEntity>): Promise<TPaginateResult<AnyEntity>> {
        const { page = 1, limit = 10 } = query;
        const offset = (page - 1) * limit;
        let data: AnyEntity[] = this.data;
        //filter data via query.filters
        if (query.filter) {
            data = this.data.filter(row => {
                return query.filter!.every(filter => {
                    const rowValue = row[filter.key as keyof AnyEntity];
                    if (filter.operator === "=") {
                        return rowValue === filter.value;
                    } else if (filter.operator === "!=") {
                        return rowValue !== filter.value;
                    } else if (filter.operator === ">") {
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue > filter.value;
                    } else if (filter.operator === "<") {
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue < filter.value;
                    } else if (filter.operator === ">=") {
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue >= filter.value;
                    } else if (filter.operator === "<=") {
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue <= filter.value;
                    } else if (filter.operator === "like") {
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue.toString().includes(filter.value);
                    } else if (filter.operator === "ilike") {
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue.toString().toLowerCase().includes(filter.value.toLowerCase());
                    } else if (filter.operator === "in") {
                        //filter values should be array
                        if (!Array.isArray(filter.value)) return false;
                        return filter.value.includes(rowValue);
                    } else if (filter.operator === "not in") {
                        if (!Array.isArray(filter.value)) return false;
                        return !filter.value.includes(rowValue);
                    } else if (filter.operator === "between") {
                        if (!Array.isArray(filter.value)) return false;
                        if (rowValue === null || rowValue === undefined) return false;
                        return rowValue >= filter.value[0] && rowValue <= filter.value[1];
                    }
                })
            })
        }


        const total = data.length;
        data = data.slice(offset, offset + limit);
        const totalPages = Math.ceil(total / limit);


        return { data, page, limit, total, totalPages };
    }
}