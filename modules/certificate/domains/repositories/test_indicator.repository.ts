import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";
import { TestIndicatorEntity } from "../entities/test_indicator.entity";

export interface ITestIndicatorRepository extends ITransactionalRepository<TestIndicatorEntity> {
    findByCategory(props: { category: string, transaction?: any }): Promise<TestIndicatorEntity[]>;
}