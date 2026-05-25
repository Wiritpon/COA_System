import { eq, isNull, and } from "drizzle-orm";
import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { TestIndicatorEntity } from "../../../domains/entities/test_indicator.entity";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { testIndicators } from "../schema/test_indicator.pg.schema";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";

export class TestIndicatorPgRepository extends GenericPgTransactionalRepository<TestIndicatorEntity, typeof testIndicators> implements ITestIndicatorRepository {

    constructor(db: PgDatabase<any, any, any>) {
        super(db, "TestIndicator", testIndicators, "id", "deletedAt");
    }

    async findByCategory(props: { category: string, transaction?: AnyPgTransaction }): Promise<TestIndicatorEntity[]> {
        const { category, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(testIndicators).where(
            and(
                eq(testIndicators.category, category),
                isNull(testIndicators.deletedAt)
            )
        );
        return result.map(rowToEntity<TestIndicatorEntity>);
    }
}