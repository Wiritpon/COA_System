import { BaseEntity } from "../../../../src/common/domains/baseEntity";

export type ProductTestSpecEntity = {
    productId: number;
    indicatorId: number;
    specificationValue: string;
    method: string | null;
    frequency: string | null;
} & BaseEntity

export type ProductTestSpecCreateEntity = Omit<ProductTestSpecEntity, keyof BaseEntity>

export type ProductTestSpecUpdateEntity = Partial<Omit<ProductTestSpecEntity, keyof BaseEntity>>