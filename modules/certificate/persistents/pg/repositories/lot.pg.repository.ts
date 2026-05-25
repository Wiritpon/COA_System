import { eq, isNull, and } from "drizzle-orm";
import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { LotEntity } from "../../../domains/entities/lot.entity";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { lots } from "../schema/lot.pg.schema";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";

export class LotPgRepository extends GenericPgTransactionalRepository<LotEntity, typeof lots> implements ILotRepository {

    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Lot", lots, "id", "deletedAt");
    }

    async findByProductId(props: { productId: number, transaction?: AnyPgTransaction }): Promise<LotEntity[]> {
        const { productId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(lots).where(
            and(
                eq(lots.productId, productId),
                isNull(lots.deletedAt)
            )
        );
        return result.map(rowToEntity<LotEntity>);
    }

    async findByLotNumber(props: { lotNumber: string, transaction?: AnyPgTransaction }): Promise<LotEntity | null> {
        const { lotNumber, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(lots).where(
            and(
                eq(lots.lotNumber, lotNumber),
                isNull(lots.deletedAt)
            )
        ).limit(1);
        return result[0] ? rowToEntity<LotEntity>(result[0]) : null;
    }
}