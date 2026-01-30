import crypto from "crypto";
import { BaseCreateEntity, BaseEntity, BaseUpdateEntity } from "../../entities";
import { IRepository } from "../../repository";
import { TFilterQuery, TPaginateQuery, TPaginateResult, TSortQuery } from "../../types";
import { ZodObject, ZodType } from "zod";

export class InMemoryRepository<
    BaseT extends BaseEntity,
    CreateT extends BaseCreateEntity,
> implements IRepository<BaseT, CreateT> {

    protected id = 1;
    constructor(
        protected readonly entityName: string = "Entity",
        protected readonly data: BaseT[],
        protected readonly baseSchema?: ZodType<BaseT>,
        protected readonly createSchema?: ZodType<CreateT>,
    ) {
    }

    generateBaseEntityValues(entity: CreateT): BaseT {
        return {
            ...entity,
            id: this.id++,
            publicId: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        } as unknown as BaseT;
    }

    async create(entity: CreateT): Promise<BaseT> {

        const newEntity = this.generateBaseEntityValues(entity);
        this.data.push(newEntity);
        return this.findById(newEntity.id);
    }
    async findById(id: BaseT['id']): Promise<BaseT> {
        const entity = this.data.find((e) => e.id === id);
        if (!entity) {
            throw new Error(`${this.entityName} not found`);
        }
        return this.baseSchema?.parse(entity) || entity;
    }
    async findAll(includeSoftDeleted: boolean = false): Promise<BaseT[]> {
        if (includeSoftDeleted) {
            return this.data.map((e) => this.baseSchema?.parse(e) || e);
        }
        return this.data.filter((e: BaseT) => !e.deletedAt).map((e) => this.baseSchema?.parse(e) || e);
    }
    async update(id: BaseT['id'], entity: Partial<BaseT>): Promise<BaseT> {
        const index = this.data.findIndex((e) => e.id === id);
        if (index === -1) {
            throw new Error(`${this.entityName} not found`);
        }

        const baseEntity = this.data[index];
        //update baseentity keys from entity
        const updatedEntity = {
            ...baseEntity,
            ...entity,
            updatedAt: new Date().toISOString(),
        } as unknown as BaseT;
        this.data[index] = updatedEntity;

        return this.findById(id);
    }
    async delete(id: BaseT['id']): Promise<BaseT> {
        const index = this.data.findIndex((e) => e.id === id);
        if (index === -1) {
            throw new Error(`${this.entityName} not found`);
        }
        this.data[index].deletedAt = new Date().toISOString();
        return this.findById(id);
    }
    async paginate(query: TPaginateQuery<BaseT>, includeSoftDeleted: boolean = false): Promise<TPaginateResult<BaseT>> {
        const { page, limit, filter, sort } = query;
        let filterData = [...this.data];

        if (filter) {
            filterData = filterData.filter(InmemoryFilterFunction(filter));
            if (!includeSoftDeleted) {
                filterData = filterData.filter((e) => !e.deletedAt);
            }
        }

        if (sort) {
            filterData.sort(InmemorySortFunction(sort));
        }

        const total = filterData.length;
        const totalPages = Math.ceil(total / limit);
        const resultData = filterData.slice((page - 1) * limit, page * limit);

        return {
            data: resultData.map((e) => this.baseSchema?.parse(e) || e),
            page,
            limit,
            total,
            totalPages,
        };
    }
}

export const InmemoryFilterFunction = <T>(filter: TFilterQuery<T>) => (row: T) => {
    return filter.every((f) => {
        const value = row[f.key];
        if (value === null || value === undefined) {
            return false;
        }
        if (f.operator === "=") {
            return value === f.value;
        }
        if (f.operator === "!=") {
            return value !== f.value;
        }
        if (f.operator === ">") {
            return value > f.value;
        }
        if (f.operator === "<") {
            return value < f.value;
        }
        if (f.operator === ">=") {
            return value >= f.value;
        }
        if (f.operator === "<=") {
            return value <= f.value;
        }
        if (f.operator === "like") {
            if (typeof value === 'string') {
                return value.includes(f.value);
            }
            return false;
        }
        if (f.operator === "ilike") {
            if (typeof value === 'string') {
                return value.toLowerCase().includes(f.value.toLowerCase());
            }
            return false;
        }
        if (f.operator === "in") {
            if (Array.isArray(value)) {
                return value.includes(f.value);
            }
            return false;
        }
        if (f.operator === "not in") {
            if (Array.isArray(value)) {
                return !value.includes(f.value);
            }
            return false;
        }
        return false;
    });
}

export const InmemorySortFunction = <T>(sort: TSortQuery<T>) => (a: T, b: T) => {
    for (const s of sort) {
        const valA = a[s.key];
        const valB = b[s.key];

        if (valA === valB) continue;

        if (valA === undefined || valA === null) return s.order === "asc" ? 1 : -1;
        if (valB === undefined || valB === null) return s.order === "asc" ? -1 : 1;

        if (valA > valB) return s.order === "asc" ? 1 : -1;
        if (valA < valB) return s.order === "asc" ? -1 : 1;
    }
    return 0;
}