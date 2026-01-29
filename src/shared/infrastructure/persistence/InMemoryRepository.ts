import { IRepository } from "../../repository";
import { BaseEntity, TFilterQuery, TPaginateQuery, TPaginateResult, TSortQuery } from "../../types";

export class InMemoryRepository<T extends BaseEntity> implements IRepository<T> {

    constructor(protected readonly entityName: string = "Entity", protected readonly data: T[]) { }

    async create(entity: T): Promise<T> {
        this.data.push(entity);
        return entity;
    }
    async findById(id: string): Promise<T> {
        const entity = this.data.find((e) => e.id === id);
        if (!entity) {
            throw new Error(`${this.entityName} not found`);
        }
        return entity;
    }
    async findAll(): Promise<T[]> {
        return this.data;
    }
    async update(entity: T): Promise<T> {
        const index = this.data.findIndex((e) => e.id === entity.id);
        if (index === -1) {
            throw new Error(`${this.entityName} not found`);
        }
        this.data[index] = entity;
        return entity;
    }
    async delete(entity: T): Promise<T> {
        const index = this.data.findIndex((e) => e.id === entity.id);
        if (index === -1) {
            throw new Error(`${this.entityName} not found`);
        }
        this.data.splice(index, 1);
        return entity;
    }
    async paginate(query: TPaginateQuery<T>): Promise<TPaginateResult<T>> {
        const { page, limit, filter, sort } = query;
        let filterData = [...this.data];

        if (filter) {
            filterData = filterData.filter(InmemoryFilterFunction(filter));
        }

        if (sort) {
            filterData.sort(InmemorySortFunction(sort));
        }

        const total = filterData.length;
        const totalPages = Math.ceil(total / limit);
        const resultData = filterData.slice((page - 1) * limit, page * limit);

        return {
            data: resultData,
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