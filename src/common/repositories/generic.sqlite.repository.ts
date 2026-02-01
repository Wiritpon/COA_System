import { and, asc, between, count, desc, eq, gt, gte, ilike, inArray, lt, lte, ne, notInArray, SQL } from "drizzle-orm";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import { BaseEntity, TimestampEntity } from "../domains/baseEntity";
import { TPaginateQuery, TPaginateResult } from "../types";
import { IRepository } from "./repository.interface";

export const rowToEntity = <AnyEntity extends BaseEntity>(row: any): AnyEntity => {
    return {
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
        deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    };
}

export const rowToTimestampEntity = <AnyEntity extends TimestampEntity>(row: any): AnyEntity => {
    return {
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
    };
}
//AE = Any Entity
//TB = Table
export class GenericSqliteRepository<AE extends BaseEntity, TB extends SQLiteTable> implements IRepository<AE> {
    constructor(protected db: LibSQLDatabase<any>,
        protected entityName: string,
        protected table: TB,
        protected idColumn: keyof TB,
        protected deletedAtColumn: keyof TB
    ) { }

    async create(entity: Omit<AE, keyof TimestampEntity | "deletedAt" | "id">): Promise<AE> {
        const now = new Date().toISOString();
        const payload = {
            ...entity,
            createdAt: now,
            updatedAt: now,
            deletedAt: null
        } as TB["$inferInsert"];
        const [result] = await this.db.insert(this.table).values(payload).returning();
        return rowToEntity<AE>(result);
    }

    async update(id: number, entity: Partial<Omit<AE, keyof TimestampEntity | "deletedAt" | "id">>): Promise<AE> {
        //check not found
        const [checkResult] = await this.db.select().from(this.table).where(eq(this.table[this.idColumn] as any, id));
        if (!checkResult) {
            throw new Error(`${this.entityName} not found`);
        }

        const payload = {
            ...entity,
            updatedAt: new Date().toISOString()
        } as TB["$inferSelect"];
        const [result] = await this.db.update(this.table).set(payload).where(eq(this.table[this.idColumn] as any, id)).returning();
        return rowToEntity<AE>(result);
    }
    async delete(id: number): Promise<AE> {
        //check not found
        const [checkResult] = await this.db.select().from(this.table).where(eq(this.table[this.idColumn] as any, id));
        if (!checkResult) {
            throw new Error(`${this.entityName} not found`);
        }
        const [result] = await this.db.update(this.table).set(
            { [this.deletedAtColumn]: new Date().toISOString() } as any
        ).where(eq(this.table[this.idColumn] as any, id)).returning();
        return rowToEntity<AE>(result);
    }
    async findById(id: number): Promise<AE> {
        const [result] = await this.db.select().from(this.table).where(eq(this.table[this.idColumn] as any, id));
        if (!result) {
            throw new Error(`${this.entityName} not found`); // Match memory repo behavior
        }
        return rowToEntity<AE>(result);
    }
    async findAll(): Promise<AE[]> {
        const result = await this.db.select().from(this.table);
        return result.map(rowToEntity<AE>);
    }
    async paginate(query: TPaginateQuery<AE>): Promise<TPaginateResult<AE>> {
        const { page = 1, limit = 10 } = query;
        const offset = (page - 1) * limit;

        let conditions: SQL[] = []

        if (query.filter) {
            query.filter.forEach(filter => {
                const col = this.table[filter.key as keyof TB] as any;
                if (filter.operator === "=") {
                    conditions.push(eq(col, filter.value));
                } else if (filter.operator === "!=") {
                    conditions.push(ne(col, filter.value));
                } else if (filter.operator === ">") {
                    conditions.push(gt(col, filter.value));
                } else if (filter.operator === "<") {
                    conditions.push(lt(col, filter.value));
                } else if (filter.operator === ">=") {
                    conditions.push(gte(col, filter.value));
                } else if (filter.operator === "<=") {
                    conditions.push(lte(col, filter.value));
                } else if (filter.operator === "like") {
                    conditions.push(ilike(col, filter.value));
                } else if (filter.operator === "ilike") {
                    conditions.push(ilike(col, filter.value));
                } else if (filter.operator === "in") {
                    conditions.push(inArray(col, filter.value));
                } else if (filter.operator === "not in") {
                    if (!Array.isArray(filter.value)) {
                        return;
                    }
                    conditions.push(notInArray(col, filter.value));
                } else if (filter.operator === "between") {
                    conditions.push(between(col, filter.value[0], filter.value[1]));
                }
            })
        }

        let orderBy: SQL[] = []

        if (query.sort) {
            query.sort.forEach(sort => {
                const col = this.table[sort.key as keyof TB] as any;
                if (sort.order === "asc") {
                    orderBy.push(asc(col));
                } else {
                    orderBy.push(desc(col));
                }
            })
        }

        let baseQuery = this.db.select().from(this.table).$dynamic();
        let countQuery = this.db.select({ count: count() }).from(this.table).$dynamic();

        if (query.filter) {
            baseQuery = baseQuery.where(and(...conditions));
            countQuery = countQuery.where(and(...conditions));
        }

        if (query.sort) {
            baseQuery = baseQuery.orderBy(...orderBy);
        }

        baseQuery = baseQuery.limit(limit).offset(offset);

        const [data, [{ count: totalCount }]] = await Promise.all([
            baseQuery,
            countQuery
        ]);

        return {
            data: data.map(rowToEntity<AE>),
            page,
            limit,
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit)
        };
    }
}


export async function sqlitePaginateFunction<AE extends BaseEntity, TB extends SQLiteTable>(db: LibSQLDatabase<any>, table: TB, query: TPaginateQuery<AE>): Promise<TPaginateResult<AE>> {

    const { page = 1, limit = 10 } = query;
    const offset = (page - 1) * limit;

    let conditions: SQL[] = []

    if (query.filter) {
        query.filter.forEach(filter => {
            const col = table[filter.key as keyof TB] as any;
            if (filter.operator === "=") {
                conditions.push(eq(col, filter.value));
            } else if (filter.operator === "!=") {
                conditions.push(ne(col, filter.value));
            } else if (filter.operator === ">") {
                conditions.push(gt(col, filter.value));
            } else if (filter.operator === "<") {
                conditions.push(lt(col, filter.value));
            } else if (filter.operator === ">=") {
                conditions.push(gte(col, filter.value));
            } else if (filter.operator === "<=") {
                conditions.push(lte(col, filter.value));
            } else if (filter.operator === "like") {
                conditions.push(ilike(col, filter.value));
            } else if (filter.operator === "ilike") {
                conditions.push(ilike(col, filter.value));
            } else if (filter.operator === "in") {
                conditions.push(inArray(col, filter.value));
            } else if (filter.operator === "not in") {
                if (!Array.isArray(filter.value)) {
                    return;
                }
                conditions.push(notInArray(col, filter.value));
            } else if (filter.operator === "between") {
                conditions.push(between(col, filter.value[0], filter.value[1]));
            }
        })
    }

    let orderBy: SQL[] = []

    if (query.sort) {
        query.sort.forEach(sort => {
            const col = table[sort.key as keyof TB] as any;
            if (sort.order === "asc") {
                orderBy.push(asc(col));
            } else {
                orderBy.push(desc(col));
            }
        })
    }

    let baseQuery = db.select().from(table).$dynamic();
    let countQuery = db.select({ count: count() }).from(table).$dynamic();

    if (query.filter) {
        baseQuery = baseQuery.where(and(...conditions));
        countQuery = countQuery.where(and(...conditions));
    }

    if (query.sort) {
        baseQuery = baseQuery.orderBy(...orderBy);
    }

    baseQuery = baseQuery.limit(limit).offset(offset);

    const [data, [{ count: totalCount }]] = await Promise.all([
        baseQuery,
        countQuery
    ]);

    return {
        data: data.map(rowToEntity<AE>),
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
    };
}

export async function simpleEntityPaginateFunction<AE, TB extends SQLiteTable>(db: LibSQLDatabase<any>, table: TB, query: TPaginateQuery<AE>): Promise<TPaginateResult<AE>> {

    const { page = 1, limit = 10 } = query;
    const offset = (page - 1) * limit;

    let conditions: SQL[] = []

    if (query.filter) {
        query.filter.forEach(filter => {
            const col = table[filter.key as keyof TB] as any;
            if (filter.operator === "=") {
                conditions.push(eq(col, filter.value));
            } else if (filter.operator === "!=") {
                conditions.push(ne(col, filter.value));
            } else if (filter.operator === ">") {
                conditions.push(gt(col, filter.value));
            } else if (filter.operator === "<") {
                conditions.push(lt(col, filter.value));
            } else if (filter.operator === ">=") {
                conditions.push(gte(col, filter.value));
            } else if (filter.operator === "<=") {
                conditions.push(lte(col, filter.value));
            } else if (filter.operator === "like") {
                conditions.push(ilike(col, filter.value));
            } else if (filter.operator === "ilike") {
                conditions.push(ilike(col, filter.value));
            } else if (filter.operator === "in") {
                conditions.push(inArray(col, filter.value));
            } else if (filter.operator === "not in") {
                if (!Array.isArray(filter.value)) {
                    return;
                }
                conditions.push(notInArray(col, filter.value));
            } else if (filter.operator === "between") {
                conditions.push(between(col, filter.value[0], filter.value[1]));
            }
        })
    }

    let orderBy: SQL[] = []

    if (query.sort) {
        query.sort.forEach(sort => {
            const col = table[sort.key as keyof TB] as any;
            if (sort.order === "asc") {
                orderBy.push(asc(col));
            } else {
                orderBy.push(desc(col));
            }
        })
    }

    let baseQuery = db.select().from(table).$dynamic();
    let countQuery = db.select({ count: count() }).from(table).$dynamic();

    if (query.filter) {
        baseQuery = baseQuery.where(and(...conditions));
        countQuery = countQuery.where(and(...conditions));
    }

    if (query.sort) {
        baseQuery = baseQuery.orderBy(...orderBy);
    }

    baseQuery = baseQuery.limit(limit).offset(offset);

    const [data, [{ count: totalCount }]] = await Promise.all([
        baseQuery,
        countQuery
    ]);

    return {
        data: data.map((row) => row as unknown as AE),
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
    };
}