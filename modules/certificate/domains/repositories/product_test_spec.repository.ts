import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";
import { ProductTestSpecEntity } from "../entities/product_test_spec.entity";

export interface IProductTestSpecRepository extends ITransactionalRepository<ProductTestSpecEntity> {
    findByProductId(props: { productId: number, transaction?: any }): Promise<ProductTestSpecEntity[]>;
    findByIndicatorId(props: { indicatorId: number, transaction?: any }): Promise<ProductTestSpecEntity[]>;
    findByProductAndIndicator(props: { productId: number, indicatorId: number, transaction?: any }): Promise<ProductTestSpecEntity | null>;
}