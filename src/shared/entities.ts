import { z } from 'zod'
import { id } from 'zod/v4/locales'


export const BaseEntitySchema = z.object({
    id: z.number(),
    publicId: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),

    deletedAt: z.iso.datetime().nullish(),
    createdBy: z.number().nullish(),
    updatedBy: z.number().nullish(),
    deletedBy: z.number().nullish(),

    createdByPublicId: z.union([z.undefined(), z.string()]).nullish(),
    updatedByPublicId: z.union([z.undefined(), z.string()]).nullish(),
    deletedByPublicId: z.union([z.undefined(), z.string()]).nullish(),
})

export const BaseCreateEntitySchema = BaseEntitySchema.partial({
    id: true,
    publicId: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    createdBy: true,
    updatedBy: true,
    deletedBy: true,
    createdByPublicId: true,
    updatedByPublicId: true,
    deletedByPublicId: true,
})

export const BaseUpdateEntitySchema = BaseEntitySchema.partial({
    id: true,
    publicId: true,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
    createdBy: true,
    updatedBy: true,
    deletedBy: true,
    createdByPublicId: true,
    updatedByPublicId: true,
    deletedByPublicId: true,
})

export type BaseEntity = z.infer<typeof BaseEntitySchema>
export type BaseCreateEntity = z.infer<typeof BaseCreateEntitySchema>
export type BaseUpdateEntity = z.infer<typeof BaseUpdateEntitySchema>