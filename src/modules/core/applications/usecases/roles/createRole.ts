import z from "zod";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { RoleCreateDto, RoleResponseDto } from "../../dtos/role.dto";
import { BusinessValidationError } from "../../../../../common/errors";
import { IPermissionRoleRepository } from "../../../domains/repositories/permission_role.repository";
import { RoleWithPermissionsCreateDto, RoleWithPermissionsEntityToResponseDto } from "../../dtos/role.aggs.dto";
import { PermissionEntity } from "../../../domains/entities/permission.entity";

interface CreateRoleDeps {
    roleRepository: IRoleRepository
}

interface CreateRoleProps {
    dto: RoleCreateDto
}

export const CreateRole = ({ roleRepository }: CreateRoleDeps) => async ({ dto }: CreateRoleProps) => {

    const issues = [] as z.core.$ZodSuperRefineIssue[]

    return await roleRepository.transaction(async (transaction) => {
        const existingRole = await roleRepository.findByName(dto.name, transaction)

        if (existingRole) {
            issues.push({ path: ["name"], message: "Role name already exists", code: "custom" });
        }

        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }

        const role = await roleRepository.create(dto, transaction)
        return RoleResponseDto.parse(role)
    })
}


interface CreateRoleWithPermissionsDeps {
    roleRepository: IRoleRepository
    permissionRoleRepository: IPermissionRoleRepository
}

interface CreateRoleWithPermissionsProps {
    dto: RoleWithPermissionsCreateDto
}

export const CreateRoleWithPermissions = ({ roleRepository, permissionRoleRepository }: CreateRoleWithPermissionsDeps) => async ({ dto }: CreateRoleWithPermissionsProps) => {

    const issues = [] as z.core.$ZodSuperRefineIssue[]

    return await roleRepository.transaction(async (transaction) => {
        const existingRole = await roleRepository.findByName(dto.name, transaction)

        if (existingRole) {
            issues.push({ path: ["name"], message: "Role name already exists", code: "custom" });
        }

        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }
        const role = await roleRepository.create(dto, transaction)
        let permission = [] as PermissionEntity[]
        if (dto.permissions.length > 0) {
            permission = await permissionRoleRepository.syncPermissions(role.id, dto.permissions, transaction)
        }

        return RoleWithPermissionsEntityToResponseDto(
            role,
            permission
        )
    })
}