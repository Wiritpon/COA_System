import z, { ZodType } from "zod"
import { TestIndicatorCreateEntity, TestIndicatorEntity, TestIndicatorUpdateEntity } from "../../domains/entities/test_indicator.entity"

export const TestIndicatorCreateDto = z.object({
    indicatorName: z.string().min(1, "Indicator name is required"),
    category: z.string().min(1, "Category is required"),
    unit: z.string().nullable().optional(),
    testMethod: z.string().nullable().optional(),
    referenceStandard: z.string().nullable().optional(),
    frequency: z.string().nullable().optional(),
}) satisfies ZodType<TestIndicatorCreateEntity>

export const TestIndicatorUpdateDto = z.object({
    indicatorName: z.string().min(1, "Indicator name is required").optional(),
    category: z.string().min(1, "Category is required").optional(),
    unit: z.string().nullable().optional(),
    testMethod: z.string().nullable().optional(),
    referenceStandard: z.string().nullable().optional(),
    frequency: z.string().nullable().optional(),
}) satisfies ZodType<TestIndicatorUpdateEntity>

export type TestIndicatorCreateDto = z.infer<typeof TestIndicatorCreateDto>
export type TestIndicatorUpdateDto = z.infer<typeof TestIndicatorUpdateDto>

export const TestIndicatorResponseDto = z.object({
    id: z.number(),
    indicatorName: z.string(),
    category: z.string(),
    unit: z.string().nullable(),
    testMethod: z.string().nullable(),
    referenceStandard: z.string().nullable(),
    frequency: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable(),
    creatorName: z.string().nullish(),
    updaterName: z.string().nullish(),
} satisfies Partial<Record<keyof TestIndicatorEntity, unknown>>)

export type TestIndicatorResponseDto = z.infer<typeof TestIndicatorResponseDto>