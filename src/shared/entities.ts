import { z } from 'zod'
import { id } from 'zod/v4/locales'


export const BaseEntity = z.object({
    id: z.number(),
    publicId: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),

    deletedAt: z.iso.datetime().nullish(),
    createdBy: z.number().nullish(),
    updatedBy: z.number().nullish(),
    deletedBy: z.number().nullish(),

    createdByPublicId: z.union([z.undefined(), z.string()]),
    updatedByPublicId: z.union([z.undefined(), z.string()]),
    deletedByPublicId: z.union([z.undefined(), z.string()]),
})

export const BaseCreateEntity = BaseEntity.partial({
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

export const BaseUpdateEntity = BaseEntity.partial({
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

export type BaseEntity = z.infer<typeof BaseEntity>
export type BaseCreateEntity = z.infer<typeof BaseCreateEntity>
export type BaseUpdateEntity = z.infer<typeof BaseUpdateEntity>