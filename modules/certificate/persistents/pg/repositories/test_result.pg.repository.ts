import { eq, isNull, and } from "drizzle-orm";
import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { TestResultEntity } from "../../../domains/entities/test_result.entity";
import { ITestResultRepository } from "../../../domains/repositories/test_result.repository";
import { testResults } from "../schema/test_result.pg.schema";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";

export class TestResultPgRepository extends GenericPgTransactionalRepository<TestResultEntity, typeof testResults> implements ITestResultRepository {

    constructor(db: PgDatabase<any, any, any>) {
        super(db, "TestResult", testResults, "id", "deletedAt");
    }

    async findByCertificateId(props: { certificateId: number, transaction?: AnyPgTransaction }): Promise<TestResultEntity[]> {
        const { certificateId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(testResults).where(
            and(
                eq(testResults.certificateId, certificateId),
                isNull(testResults.deletedAt)
            )
        );
        return result.map(rowToEntity<TestResultEntity>);
    }

    async findByIndicatorId(props: { indicatorId: number, transaction?: AnyPgTransaction }): Promise<TestResultEntity[]> {
        const { indicatorId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(testResults).where(
            and(
                eq(testResults.indicatorId, indicatorId),
                isNull(testResults.deletedAt)
            )
        );
        return result.map(rowToEntity<TestResultEntity>);
    }
}