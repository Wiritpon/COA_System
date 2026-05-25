import z, { ZodType } from "zod"
import { ProductCreateEntity, ProductEntity, ProductUpdateEntity } from "../../domains/entities/product.entity"

export const ProductCreateDto = z.object({
    productName: z.string().min(1, "Product name is required"),
    productImage: z.string().nullable().optional(),
    plantName: z.string().nullable().optional(),
    partUsed: z.string().nullable().optional(),
    shelfLife: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
}) satisfies ZodType<ProductCreateEntity>

export const ProductUpdateDto = z.object({
    productName: z.string().min(1, "Product name is required").optional(),
    productImage: z.string().nullable().optional(),
    plantName: z.string().nullable().optional(),
    partUsed: z.string().nullable().optional(),
    shelfLife: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
}) satisfies ZodType<ProductUpdateEntity>

export type ProductCreateDto = z.infer<typeof ProductCreateDto>
export type ProductUpdateDto = z.infer<typeof ProductUpdateDto>

export const ProductResponseDto = z.object({
    id: z.number(),
    productName: z.string(),
    productImage: z.string().nullable(),
    plantName: z.string().nullable(),
    partUsed: z.string().nullable(),
    shelfLife: z.string().nullable(),
    description: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable(),
    creatorName: z.string().nullish(),
    updaterName: z.string().nullish(),
} satisfies Partial<Record<keyof ProductEntity, unknown>>)

export type ProductResponseDto = z.infer<typeof ProductResponseDto>