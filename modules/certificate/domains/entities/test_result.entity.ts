import { BaseEntity } from "../../../../src/common/domains/baseEntity";

export type TestResultEntity = {
    certificateId: number | null;
    lotId: number | null;
    indicatorId: number | null;
    indicatorName: string;
    resultValue: string;
    specificationValue: string | null;
    method: string | null;
    frequency: string | null;
    testedDate: Date | null;
} & BaseEntity

export type TestResultCreateEntity = Omit<TestResultEntity, keyof BaseEntity>

export type TestResultUpdateEntity = Partial<Omit<TestResultEntity, keyof BaseEntity>>