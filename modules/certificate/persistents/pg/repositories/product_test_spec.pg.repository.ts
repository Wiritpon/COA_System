import { eq, isNull, and } from "drizzle-orm";
import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { ProductTestSpecEntity } from "../../../domains/entities/product_test_spec.entity";
import { IProductTestSpecRepository } from "../../../domains/repositories/product_test_spec.repository";
import { productTestSpecs } from "../schema/product_test_spec.pg.schema";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";

export class ProductTestSpecPgRepository extends GenericPgTransactionalRepository<ProductTestSpecEntity, typeof productTestSpecs> implements IProductTestSpecRepository {

    constructor(db: PgDatabase<any, any, any>) {
        super(db, "ProductTestSpec", productTestSpecs, "id", "deletedAt");
    }

    async findByProductId(props: { productId: number, transaction?: AnyPgTransaction }): Promise<ProductTestSpecEntity[]> {
        const { productId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(productTestSpecs).where(
            and(
                eq(productTestSpecs.productId, productId),
                isNull(productTestSpecs.deletedAt)
            )
        );
        return result.map(rowToEntity<ProductTestSpecEntity>);
    }

    async findByIndicatorId(props: { indicatorId: number, transaction?: AnyPgTransaction }): Promise<ProductTestSpecEntity[]> {
        const { indicatorId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(productTestSpecs).where(
            and(
                eq(productTestSpecs.indicatorId, indicatorId),
                isNull(productTestSpecs.deletedAt)
            )
        );
        return result.map(rowToEntity<ProductTestSpecEntity>);
    }

    async findByProductAndIndicator(props: { productId: number, indicatorId: number, transaction?: AnyPgTransaction }): Promise<ProductTestSpecEntity | null> {
        const { productId, indicatorId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(productTestSpecs).where(
            and(
                eq(productTestSpecs.productId, productId),
                eq(productTestSpecs.indicatorId, indicatorId),
                isNull(productTestSpecs.deletedAt)
            )
        ).limit(1);
        return result[0] ? rowToEntity<ProductTestSpecEntity>(result[0]) : null;
    }
}