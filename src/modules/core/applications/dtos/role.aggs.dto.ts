import z from "zod"
import { PermissionEntity } from "../../domains/entities/permission.entity"
import { RoleWithPermissionsEntity } from "../../domains/entities/role.aggregate"
import { RoleEntity } from "../../domains/entities/role.entity"
import { RoleCreateDto, RoleUpdateDto } from "./role.dto"

export const RoleWithPermissionsResponseDto = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().default(""),
    createdAt: z.date(),
    updatedAt: z.date(),
    permissions: z.array(z.string()),
} satisfies Partial<Record<keyof RoleWithPermissionsEntity, unknown>>)

export type RoleWithPermissionsResponseDto = z.infer<typeof RoleWithPermissionsResponseDto>


export function RoleWithPermissionsEntityToResponseDto(
    role: RoleEntity,
    permissions: PermissionEntity[]
): RoleWithPermissionsResponseDto {
    return RoleWithPermissionsResponseDto.parse({
        ...role,
        permissions: permissions.map(permission => permission.name),
    })
}

export const RoleWithPermissionsCreateDto = RoleCreateDto.extend({
    permissions: z.array(z.string()).default([]),
})

export type RoleWithPermissionsCreateDto = z.infer<typeof RoleWithPermissionsCreateDto>

export const RoleWithPermissionsUpdateDto = RoleUpdateDto.extend({
    permissions: z.array(z.string()).optional().default([]).optional(),
})

export type RoleWithPermissionsUpdateDto = z.infer<typeof RoleWithPermissionsUpdateDto>
