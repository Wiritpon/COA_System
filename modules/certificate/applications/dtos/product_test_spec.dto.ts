import z, { ZodType } from "zod"
import { ProductTestSpecCreateEntity, ProductTestSpecEntity, ProductTestSpecUpdateEntity } from "../../domains/entities/product_test_spec.entity"

export const ProductTestSpecCreateDto = z.object({
    productId: z.number(),
    indicatorId: z.number(),
    specificationValue: z.string().min(1, "Specification value is required"),
    method: z.string().nullable().default(null),
    frequency: z.string().nullable().default(null),
}) satisfies ZodType<ProductTestSpecCreateEntity>

export const ProductTestSpecUpdateDto = z.object({
    productId: z.number().optional(),
    indicatorId: z.number().optional(),
    specificationValue: z.string().min(1, "Specification value is required").optional(),
    method: z.string().nullable().optional(),
    frequency: z.string().nullable().optional(),
}) satisfies ZodType<ProductTestSpecUpdateEntity>

export type ProductTestSpecCreateDto = z.infer<typeof ProductTestSpecCreateDto>
export type ProductTestSpecUpdateDto = z.infer<typeof ProductTestSpecUpdateDto>

export const ProductTestSpecResponseDto = z.object({
    id: z.number(),
    productId: z.number(),
    indicatorId: z.number(),
    specificationValue: z.string(),
    method: z.string().nullable(),
    frequency: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable(),
    creatorName: z.string().nullish(),
    updaterName: z.string().nullish(),
} satisfies Partial<Record<keyof ProductTestSpecEntity, unknown>>)

export type ProductTestSpecResponseDto = z.infer<typeof ProductTestSpecResponseDto>