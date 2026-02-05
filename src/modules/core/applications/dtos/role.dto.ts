import z from "zod"

export const RoleResponseDto = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
})

export type RoleResponseDto = z.infer<typeof RoleResponseDto>
