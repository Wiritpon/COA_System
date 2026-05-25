import z, { ZodType } from "zod"
import { LotCreateEntity, LotEntity, LotUpdateEntity } from "../../domains/entities/lot.entity"

export const LotCreateDto = z.object({
    productId: z.number({ required_error: "Product is required" }),
    lotNumber: z.string().min(1, "Lot number is required"),
    manufacturingDate: z.coerce.date({ required_error: "Manufacturing date is required" }),
    expiryDate: z.coerce.date({ required_error: "Expiry date is required" }),
    cityOfOrigin: z.string().nullable().optional(),
    harvestingPeriod: z.string().nullable().optional(),
}) satisfies ZodType<LotCreateEntity>

export const LotUpdateDto = z.object({
    productId: z.number().optional(),
    lotNumber: z.string().min(1, "Lot number is required").optional(),
    manufacturingDate: z.coerce.date().optional(),
    expiryDate: z.coerce.date().optional(),
    cityOfOrigin: z.string().nullable().optional(),
    harvestingPeriod: z.string().nullable().optional(),
}) satisfies ZodType<LotUpdateEntity>

export type LotCreateDto = z.infer<typeof LotCreateDto>
export type LotUpdateDto = z.infer<typeof LotUpdateDto>

export const LotResponseDto = z.object({
    id: z.number(),
    productId: z.number(),
    lotNumber: z.string(),
    manufacturingDate: z.date(),
    expiryDate: z.date(),
    cityOfOrigin: z.string().nullable(),
    harvestingPeriod: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable(),
    creatorName: z.string().nullish(),
    updaterName: z.string().nullish(),
} satisfies Partial<Record<keyof LotEntity, unknown>>)

export type LotResponseDto = z.infer<typeof LotResponseDto>