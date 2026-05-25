import z, { ZodType } from "zod"
import { TestResultCreateEntity, TestResultEntity, TestResultUpdateEntity } from "../../domains/entities/test_result.entity"

export const TestResultCreateDto = z.object({
    certificateId: z.number().nullable().default(null),
    lotId: z.number().nullable().default(null),
    indicatorId: z.number().nullable().default(null),
    indicatorName: z.string().min(1, "Indicator name is required"),
    resultValue: z.string().min(1, "Result value is required"),
    specificationValue: z.string().nullable().default(null),
    method: z.string().nullable().default(null),
    frequency: z.string().nullable().default(null),
    testedDate: z.coerce.date().nullable().default(null),
}) satisfies ZodType<TestResultCreateEntity>

export const TestResultUpdateDto = z.object({
    certificateId: z.number().nullable().optional(),
    lotId: z.number().nullable().optional(),
    indicatorId: z.number().nullable().optional(),
    indicatorName: z.string().min(1).optional(),
    resultValue: z.string().min(1, "Result value is required").optional(),
    specificationValue: z.string().nullable().optional(),
    method: z.string().nullable().optional(),
    frequency: z.string().nullable().optional(),
    testedDate: z.coerce.date().nullable().optional(),
}) satisfies ZodType<TestResultUpdateEntity>

export type TestResultCreateDto = z.infer<typeof TestResultCreateDto>
export type TestResultUpdateDto = z.infer<typeof TestResultUpdateDto>

export const TestResultResponseDto = z.object({
    id: z.number(),
    certificateId: z.number().nullable(),
    lotId: z.number().nullable(),
    indicatorId: z.number().nullable(),
    indicatorName: z.string(),
    resultValue: z.string(),
    specificationValue: z.string().nullable(),
    method: z.string().nullable(),
    frequency: z.string().nullable(),
    testedDate: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable(),
    creatorName: z.string().nullish(),
    updaterName: z.string().nullish(),
} satisfies Partial<Record<keyof TestResultEntity, unknown>>)

export type TestResultResponseDto = z.infer<typeof TestResultResponseDto>