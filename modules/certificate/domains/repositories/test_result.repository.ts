import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";
import { TestResultEntity } from "../entities/test_result.entity";

export interface ITestResultRepository extends ITransactionalRepository<TestResultEntity> {
    findByCertificateId(props: { certificateId: number, transaction?: any }): Promise<TestResultEntity[]>;
    findByIndicatorId(props: { indicatorId: number, transaction?: any }): Promise<TestResultEntity[]>;
}