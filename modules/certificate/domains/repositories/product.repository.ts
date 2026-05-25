import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";
import { ProductEntity } from "../entities/product.entity";

export interface IProductRepository extends ITransactionalRepository<ProductEntity> {
    findByName(props: { productName: string, transaction?: any }): Promise<ProductEntity | null>;
}