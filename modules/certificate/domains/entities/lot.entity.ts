import { BaseEntity } from "../../../../src/common/domains/baseEntity";

export type LotEntity = {
    productId: number;
    lotNumber: string;
    manufacturingDate: Date;
    expiryDate: Date;
    cityOfOrigin: string | null;
    harvestingPeriod: string | null;
} & BaseEntity

export type LotCreateEntity = Omit<LotEntity, keyof BaseEntity>

export type LotUpdateEntity = Partial<Omit<LotEntity, keyof BaseEntity>>