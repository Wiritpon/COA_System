import { BaseEntity } from "../../../../src/common/domains/baseEntity";

export type ProductEntity = {
    productName: string;
    productImage: string | null;
    plantName: string | null;
    partUsed: string | null;
    shelfLife: string | null;
    description: string | null;
} & BaseEntity

export type ProductCreateEntity = Omit<ProductEntity, keyof BaseEntity>

export type ProductUpdateEntity = Partial<Omit<ProductEntity, keyof BaseEntity>>