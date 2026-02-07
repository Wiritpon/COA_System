import { and, or, asc, between, count, desc, eq, gt, gte, ilike, inArray, like, lt, lte, ne, notInArray, SQL, SQL as SQLDrizzle, isNull } from "drizzle-orm";
import { PgDatabase, PgTable, alias } from "drizzle-orm/pg-core";
import { getTableColumns } from "drizzle-orm";
import { BaseEntity, TimestampEntity, AuditEntity } from "../domains/baseEntity";
import { AnyPgTransaction, AnyTransaction } from "../persistents/types";
import { TPaginateQuery, TPaginateResult } from "../types";
import { ITransactionalRepository } from "./repository.interface";


export const rowToEntity = <AnyEntity extends BaseEntity>(row: any): AnyEntity => {
    return {
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
        deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
        createdBy: row.createdBy,
        updatedBy: row.updatedBy,
        creatorName: row.creatorName,
        updaterName: row.updaterName,
    };
}

export const rowToTimestampEntity = <AnyEntity extends TimestampEntity & AuditEntity>(row: any): AnyEntity => {
    return {
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
        createdBy: row.createdBy,
        updatedBy: row.updatedBy,
        creatorName: row.creatorName,
        updaterName: row.updaterName,
    };
}
export class GenericPgTransactionalRepository<AE extends BaseEntity, TB extends PgTable<any>> implements ITransactionalRepository<AE> {
    constructor(protected db: PgDatabase<any, any, any>,
        protected entityName: string,
        protected table: TB,
        protected idColumn: keyof TB,
        protected deletedAtColumn: keyof TB,
        protected auditTable?: PgTable
    ) { }

    async transaction<ANY>(callback: (transaction: AnyTransaction) => Promise<ANY>): Promise<ANY> {
        return this.db.transaction(async tx => {
            return await callback(tx);
        }) as Promise<ANY>;
    }

    async create(props: { entity: Omit<AE, keyof BaseEntity>, transaction?: AnyPgTransaction, userId?: number }): Promise<AE> {
        const { entity, transaction, userId } = props;
        const now = new Date();
        const payload = {
            ...entity,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            createdBy: userId ?? null,
            updatedBy: userId ?? null
        } as any;
        const client = transaction || this.db;
        const [result] = await client.insert(this.table).values(payload).returning();
        return rowToEntity<AE>(result);
    }

    async update(props: { id: number, entity: Partial<Omit<AE, keyof BaseEntity>>, transaction?: AnyPgTransaction, userId?: number }): Promise<AE> {
        const { id, entity, transaction, userId } = props;
        const client = transaction || this.db;
        const payload = {
            ...entity,
            updatedAt: new Date(),
            updatedBy: userId ?? null
        } as any;
        const [result] = await client.update(this.table).set(payload).where(
            eq(this.table[this.idColumn] as any, id)).returning();

        if (!result) {
            throw new Error(`${this.entityName} not found`);
        }

        return rowToEntity<AE>(result);
    }
    async delete(props: { id: number, transaction?: AnyPgTransaction }): Promise<AE> {
        const { id, transaction } = props;
        const client = transaction || this.db;
        const [result] = await client.update(this.table).set(
            { [this.deletedAtColumn]: new Date() } as any
        ).where(eq(this.table[this.idColumn] as any, id)).returning();

        if (!result) {
            throw new Error(`${this.entityName} not found`);
        }

        return rowToEntity<AE>(result);
    }
    async findById(props: { id: number, transaction?: AnyPgTransaction }): Promise<AE | null> {
        const { id, transaction } = props;
        const client = transaction || this.db;
        const [result] = await client.select().from(this.table as any).where(
            and(
                eq(this.table[this.idColumn] as any, id),
                isNull(this.table[this.deletedAtColumn] as any)
            )
        ).limit(1);
        if (!result) {
            return null;
        }
        return rowToEntity<AE>(result);
    }
    async findAll(props?: { transaction?: AnyPgTransaction }): Promise<AE[]> {
        const transaction = props?.transaction;
        const client = transaction || this.db;
        const result = await client.select().from(this.table as any).where(
            isNull(this.table[this.deletedAtColumn] as any)
        );
        return result.map(rowToEntity<AE>);
    }
    async paginate(props: { query: TPaginateQuery<AE>, transaction?: AnyPgTransaction }): Promise<TPaginateResult<AE>> {
        const { query, transaction } = props;
        const client = transaction || this.db;
        const { page = 1, limit = 10, withAudit = false } = query;
        const offset = (page - 1) * limit;

        let conditions: SQLDrizzle[] = []

        if (query.filter) {
            query.filter.forEach(filter => {
                let cols = (filter.key as string).split("|")
                let orCondition = [] as SQLDrizzle[]
                cols.forEach(col => {
                    const column = this.table[col as keyof TB] as any;
                    if (filter.operator === "=") {
                        orCondition.push(eq(column, filter.value));
                    } else if (filter.operator === "!=") {
                        orCondition.push(ne(column, filter.value));
                    } else if (filter.operator === ">") {
                        orCondition.push(gt(column, filter.value));
                    } else if (filter.operator === "<") {
                        orCondition.push(lt(column, filter.value));
                    } else if (filter.operator === ">=") {
                        orCondition.push(gte(column, filter.value));
                    } else if (filter.operator === "<=") {
                        orCondition.push(lte(column, filter.value));
                    } else if (filter.operator === "like") {
                        orCondition.push(like(column, `%${filter.value}%`));
                    } else if (filter.operator === "ilike") {
                        orCondition.push(ilike(column, `%${filter.value}%`));
                    } else if (filter.operator === "in") {
                        orCondition.push(inArray(column, filter.value));
                    } else if (filter.operator === "not in") {
                        if (!Array.isArray(filter.value)) {
                            return;
                        }
                        orCondition.push(notInArray(column, filter.value));
                    } else if (filter.operator === "between") {
                        orCondition.push(between(column, filter.value[0], filter.value[1]));
                    }

                })

                if (orCondition.length > 1) {
                    const combined = or(...orCondition);
                    if (combined) {
                        conditions.push(combined);
                    }
                } else if (orCondition.length === 1) {
                    conditions.push(orCondition[0]);
                }
            })
        }

        //add deletedAt filter
        conditions.push(isNull(this.table[this.deletedAtColumn] as any));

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

        let baseQuery: any;
        let countQuery = client.select({ count: count() }).from(this.table as any).$dynamic();

        if (withAudit && this.auditTable) {
            const creator = alias(this.auditTable, "creator");
            const updater = alias(this.auditTable, "updater");
            baseQuery = client.select({
                ...getTableColumns(this.table as any),
                creatorName: (creator as any).username,
                updaterName: (updater as any).username,
            }).from(this.table as any)
                .leftJoin(creator, eq((this.table as any).createdBy, (creator as any).id))
                .leftJoin(updater, eq((this.table as any).updatedBy, (updater as any).id))
                .$dynamic();
        } else {
            baseQuery = client.select().from(this.table as any).$dynamic();
        }

        if (conditions.length > 0) {
            baseQuery = baseQuery.where(and(...conditions));
            countQuery = countQuery.where(and(...conditions));
        }

        if (orderBy.length > 0) {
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
            total: Number(totalCount),
            totalPages: Math.ceil(Number(totalCount) / limit)
        };
    }
}


export async function pgPaginateFunction<AE extends BaseEntity, TB extends PgTable>(db: PgDatabase<any, any, any>, table: TB, query: TPaginateQuery<AE>, auditTable?: PgTable): Promise<TPaginateResult<AE>> {

    const client = db;
    const { page = 1, limit = 10, withAudit = false } = query;
    const offset = (page - 1) * limit;

    let conditions: SQLDrizzle[] = []

    if (query.filter) {
        query.filter.forEach(filter => {
            let cols = (filter.key as string).split("|")
            let orCondition = [] as SQLDrizzle[]
            cols.forEach(col => {
                const column = table[col as keyof TB] as any;
                if (filter.operator === "=") {
                    orCondition.push(eq(column, filter.value));
                } else if (filter.operator === "!=") {
                    orCondition.push(ne(column, filter.value));
                } else if (filter.operator === ">") {
                    orCondition.push(gt(column, filter.value));
                } else if (filter.operator === "<") {
                    orCondition.push(lt(column, filter.value));
                } else if (filter.operator === ">=") {
                    orCondition.push(gte(column, filter.value));
                } else if (filter.operator === "<=") {
                    orCondition.push(lte(column, filter.value));
                } else if (filter.operator === "like") {
                    orCondition.push(like(column, `%${filter.value}%`));
                } else if (filter.operator === "ilike") {
                    orCondition.push(ilike(column, `%${filter.value}%`));
                } else if (filter.operator === "in") {
                    orCondition.push(inArray(column, filter.value));
                } else if (filter.operator === "not in") {
                    if (!Array.isArray(filter.value)) {
                        return;
                    }
                    orCondition.push(notInArray(column, filter.value));
                } else if (filter.operator === "between") {
                    orCondition.push(between(column, filter.value[0], filter.value[1]));
                }

            })

            if (orCondition.length > 1) {
                const combined = or(...orCondition);
                if (combined) {
                    conditions.push(combined);
                }
            } else if (orCondition.length === 1) {
                conditions.push(orCondition[0]);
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

    let baseQuery: any;
    let countQuery = client.select({ count: count() }).from(table as any).$dynamic();

    if (withAudit && auditTable) {
        const creator = alias(auditTable, "creator");
        const updater = alias(auditTable, "updater");
        baseQuery = client.select({
            ...getTableColumns(table as any),
            creatorName: (creator as any).username,
            updaterName: (updater as any).username,
        }).from(table as any)
            .leftJoin(creator, eq((table as any).createdBy, (creator as any).id))
            .leftJoin(updater, eq((table as any).updatedBy, (updater as any).id))
            .$dynamic();
    } else {
        baseQuery = client.select().from(table as any).$dynamic();
    }

    if (conditions.length > 0) {
        baseQuery = baseQuery.where(and(...conditions));
        countQuery = countQuery.where(and(...conditions));
    }

    if (orderBy.length > 0) {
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
        total: Number(totalCount),
        totalPages: Math.ceil(Number(totalCount) / limit)
    };
}

export async function simplePgEntityPaginateFunction<AE, TB extends PgTable>(db: PgDatabase<any, any, any>, table: TB, query: TPaginateQuery<AE>, auditTable?: PgTable): Promise<TPaginateResult<AE>> {

    const { page = 1, limit = 10, withAudit = false } = query;
    const offset = (page - 1) * limit;

    let conditions: SQL[] = []

    if (query.filter) {
        query.filter.forEach(filter => {
            let cols = (filter.key as string).split("|")
            let orCondition = [] as SQLDrizzle[]
            cols.forEach(col => {
                const column = table[col as keyof TB] as any;
                if (filter.operator === "=") {
                    orCondition.push(eq(column, filter.value));
                } else if (filter.operator === "!=") {
                    orCondition.push(ne(column, filter.value));
                } else if (filter.operator === ">") {
                    orCondition.push(gt(column, filter.value));
                } else if (filter.operator === "<") {
                    orCondition.push(lt(column, filter.value));
                } else if (filter.operator === ">=") {
                    orCondition.push(gte(column, filter.value));
                } else if (filter.operator === "<=") {
                    orCondition.push(lte(column, filter.value));
                } else if (filter.operator === "like") {
                    orCondition.push(like(column, `%${filter.value}%`));
                } else if (filter.operator === "ilike") {
                    orCondition.push(ilike(column, `%${filter.value}%`));
                } else if (filter.operator === "in") {
                    orCondition.push(inArray(column, filter.value));
                } else if (filter.operator === "not in") {
                    if (!Array.isArray(filter.value)) {
                        return;
                    }
                    orCondition.push(notInArray(column, filter.value));
                } else if (filter.operator === "between") {
                    orCondition.push(between(column, filter.value[0], filter.value[1]));
                }

            })

            if (orCondition.length > 1) {
                const combined = or(...orCondition);
                if (combined) {
                    conditions.push(combined);
                }
            } else if (orCondition.length === 1) {
                conditions.push(orCondition[0]);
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

    let baseQuery: any;
    let countQuery = db.select({ count: count() }).from(table as any).$dynamic();

    if (withAudit && auditTable) {
        const creator = alias(auditTable, "creator");
        const updater = alias(auditTable, "updater");
        baseQuery = db.select({
            ...getTableColumns(table as any),
            creatorName: (creator as any).username,
            updaterName: (updater as any).username,
        }).from(table as any)
            .leftJoin(creator, eq((table as any).createdBy, (creator as any).id))
            .leftJoin(updater, eq((table as any).updatedBy, (updater as any).id))
            .$dynamic();
    } else {
        baseQuery = db.select().from(table as any).$dynamic();
    }

    if (conditions.length > 0) {
        baseQuery = baseQuery.where(and(...conditions));
        countQuery = countQuery.where(and(...conditions));
    }

    if (orderBy.length > 0) {
        baseQuery = baseQuery.orderBy(...orderBy);
    }

    baseQuery = baseQuery.limit(limit).offset(offset);

    const [data, [{ count: totalCount }]] = await Promise.all([
        baseQuery,
        countQuery
    ]);

    return {
        data: data.map((row: any) => row as unknown as AE),
        page,
        limit,
        total: Number(totalCount),
        totalPages: Math.ceil(Number(totalCount) / limit)
    };
}
