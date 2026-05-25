import { eq, isNull, and } from "drizzle-orm";
import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { ProductEntity } from "../../../domains/entities/product.entity";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { products } from "../schema/product.pg.schema";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";

export class ProductPgRepository extends GenericPgTransactionalRepository<ProductEntity, typeof products> implements IProductRepository {

    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Product", products, "id", "deletedAt");
    }

    async findByName(props: { productName: string, transaction?: AnyPgTransaction }): Promise<ProductEntity | null> {
        const { productName, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(products).where(
            and(
                eq(products.productName, productName),
                isNull(products.deletedAt)
            )
        ).limit(1);
        return result[0] ? rowToEntity<ProductEntity>(result[0]) : null;
    }
}