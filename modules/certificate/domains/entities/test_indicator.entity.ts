import { BaseEntity } from "../../../../src/common/domains/baseEntity";

export type TestIndicatorEntity = {
    indicatorName: string;
    category: string;
    unit: string | null;
    testMethod: string | null;
    referenceStandard: string | null;
    frequency: string | null;
} & BaseEntity

export type TestIndicatorCreateEntity = Omit<TestIndicatorEntity, keyof BaseEntity>

export type TestIndicatorUpdateEntity = Partial<Omit<TestIndicatorEntity, keyof BaseEntity>>