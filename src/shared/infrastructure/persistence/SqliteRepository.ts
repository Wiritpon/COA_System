import { and, between, Column, eq, gt, gte, ilike, inArray, isNull, lt, lte, ne, notInArray } from "drizzle-orm";
import { LibSQLDatabase } from "drizzle-orm/libsql";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import { ZodType } from "zod";
import { BaseCreateEntity, BaseEntity, BaseUpdateEntity } from "../../entities";
import { IRepository } from "../../repository";
import { TPaginateQuery, TPaginateResult } from "../../types";
import { rowToDto } from "./utils";



export class SqliteRepository<
    BaseT extends BaseEntity,
    CreateT extends BaseCreateEntity,
> implements IRepository<BaseT, CreateT> {

    protected id = 1;
    constructor(
        protected readonly entityName: string = "Entity",
        protected readonly table: SQLiteTable<any>,
        protected readonly idColumn: Column<any>,
        protected readonly deletedAtColumn: Column<any>,
        protected readonly db: LibSQLDatabase,
        protected readonly baseSchema?: ZodType<BaseT>,
    ) {
    }
    async create(entity: CreateT): Promise<BaseT> {
        let [data] = await this.db.insert(this.table).values(entity).returning();
        return rowToDto<BaseT>(data);
    }
    async update(id: BaseT["id"], entity: Partial<BaseT>): Promise<BaseT> {
        let [data] = await this.db.update(this.table).set(entity).where(eq(this.idColumn, id)).returning();
        return rowToDto<BaseT>(data);
    }
    async delete(id: BaseT["id"]): Promise<BaseT> {
        //switch to soft delete
        let [data] = await this.db.update(this.table).set({ deletedAt: new Date() }).where(eq(this.idColumn, id)).returning();
        return rowToDto<BaseT>(data);
    }
    async findById(id: BaseT["id"]): Promise<BaseT> {
        let [data] = await this.db.select().from(this.table).where(eq(this.idColumn, id));
        return rowToDto<BaseT>(data);
    }
    async findAll(includeSoftDeleted?: boolean): Promise<BaseT[]> {
        let query = this.db.select().from(this.table).$dynamic();
        if (!includeSoftDeleted) {
            query = query.where(isNull(this.deletedAtColumn));
        }
        let data = await query;
        return data.map((e) => rowToDto<BaseT>(e));
    }
    async paginate(query: TPaginateQuery<BaseT>, includeSoftDeleted?: boolean): Promise<TPaginateResult<BaseT>> {
        let dbQuery = this.db.select().from(this.table).$dynamic();
        let conditions = [];
        if (!includeSoftDeleted) {
            conditions.push(isNull(this.deletedAtColumn));
        }

        if (conditions.length > 0) {
            dbQuery = dbQuery.where(and(...conditions));
        }

        if (query.filter) {
            query.filter.forEach((f) => {
                let value = this.table[f.key as keyof typeof this.table] as unknown as Column<any>;
                if (f.operator === "=") {
                    conditions.push(eq(value, f.value));
                }
                if (f.operator === "!=") {
                    conditions.push(ne(value, f.value));
                }
                if (f.operator === ">") {
                    conditions.push(gt(value, f.value));
                }
                if (f.operator === "<") {
                    conditions.push(lt(value, f.value));
                }
                if (f.operator === ">=") {
                    conditions.push(gte(value, f.value));
                }
                if (f.operator === "<=") {
                    conditions.push(lte(value, f.value));
                }
                if (f.operator === "like") {
                    conditions.push(ilike(value, f.value));
                }
                if (f.operator === "ilike") {
                    conditions.push(ilike(value, f.value));
                }
                if (f.operator === "in") {
                    if (Array.isArray(f.value)) {
                        conditions.push(inArray(value, f.value));
                    }
                }
                if (f.operator === "not in") {
                    if (Array.isArray(f.value)) {
                        conditions.push(notInArray(value, f.value));
                    }
                }
                if (f.operator === "between") {
                    if (Array.isArray(f.value) && f.value.length === 2) {
                        conditions.push(between(value, f.value[0], f.value[1]));
                    }
                }
            });
        }

        let data = await dbQuery;
        return {
            data: data.map((e) => rowToDto<BaseT>(e)),
            page: query.page,
            limit: query.limit,
            total: data.length,
            totalPages: Math.ceil(data.length / query.limit),
        }
    }
}