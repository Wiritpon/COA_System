import z from "zod"
import { PermissionEntity } from "../../domains/entities/permission.entity"
import { RoleEntity } from "../../domains/entities/role.entity"
import { PermissionEntityToResponseDto, PermissionResponseDto } from "./permission.dto"
import { RoleCreateDto, RoleUpdateDto } from "./role.dto"

export const RoleWithPermissionsResponseDto = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string(),
    createdAt: z.date(),
    updatedAt: z.date(),
    permissions: z.array(PermissionResponseDto),
})

export type RoleWithPermissionsResponseDto = z.infer<typeof RoleWithPermissionsResponseDto>


export function RoleWithPermissionsEntityToResponseDto(role: RoleEntity, permissions: PermissionEntity[]): RoleWithPermissionsResponseDto {
    return RoleWithPermissionsResponseDto.parse({
        ...role,
        createdAt: role.createdAt,
        updatedAt: role.updatedAt,
        permissions: permissions.map(permission => PermissionEntityToResponseDto(permission)),
    })
}

export const RoleWithPermissionsCreateDto = RoleCreateDto.extend({
    permissions: z.array(z.string()).optional().default([]),
})

export type RoleWithPermissionsCreateDto = z.infer<typeof RoleWithPermissionsCreateDto>

export const RoleWithPermissionsUpdateDto = RoleUpdateDto.extend({
    permissions: z.array(z.string()).optional().default([]).optional(),
})

export type RoleWithPermissionsUpdateDto = z.infer<typeof RoleWithPermissionsUpdateDto>
