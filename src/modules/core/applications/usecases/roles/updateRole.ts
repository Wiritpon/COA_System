import z from "zod";
import { IRoleRepository } from "../../../domains/repositories/role.repository";
import { RoleUpdateDto, RoleResponseDto } from "../../dtos/role.dto";
import { BusinessValidationError } from "../../../../../common/errors";
import { IPermissionRoleRepository } from "../../../domains/repositories/permission_role.repository";
import { RoleWithPermissionsEntityToResponseDto, RoleWithPermissionsUpdateDto } from "../../dtos/role.aggs.dto";
import { AnyTransaction } from "../../../../../common/persistents/types";

interface UpdateRoleDeps {
    roleRepository: IRoleRepository
}

interface UpdateRoleProps {
    id: number
    dto: RoleUpdateDto
    userId?: number
}

export const UpdateRole = ({ roleRepository }: UpdateRoleDeps) => async ({ id, dto, userId }: UpdateRoleProps) => {

    const issues = [] as z.core.$ZodSuperRefineIssue[]

    const validateGuard = async (transaction: AnyTransaction) => {
        const existingRole = await roleRepository.findByName({ name: dto.name, transaction })

        if (existingRole && existingRole.id !== id) {
            issues.push({ path: ["name"], message: "Role name already exists", code: "custom" });
        }

        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }
    }

    return await roleRepository.transaction(async (transaction) => {
        await validateGuard(transaction)

        const role = await roleRepository.update({ id, entity: dto, transaction, userId })
        return RoleResponseDto.parse(role)
    })
}

interface UpdateRoleWithPermissionsDeps {
    roleRepository: IRoleRepository
    permissionRoleRepository: IPermissionRoleRepository
}

interface UpdateRoleWithPermissionsProps {
    id: number
    dto: RoleWithPermissionsUpdateDto
    userId?: number
}

export const UpdateRoleWithPermissions = ({ roleRepository, permissionRoleRepository }: UpdateRoleWithPermissionsDeps) => async ({ id, dto, userId }: UpdateRoleWithPermissionsProps) => {
    const issues = [] as z.core.$ZodSuperRefineIssue[]

    const validateGuard = async (transaction: AnyTransaction) => {
        const existingRole = await roleRepository.findByName({ name: dto.name, transaction })

        if (existingRole && existingRole.id !== id) {
            issues.push({ path: ["name"], message: "Role name already exists", code: "custom" });
        }

        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }
    }

    return await roleRepository.transaction(async (transaction) => {
        await validateGuard(transaction)
        const role = await roleRepository.update({ id, entity: dto, transaction, userId })
        const permission = await permissionRoleRepository.syncPermissions({ id, permissions: dto.permissions, transaction })

        return RoleWithPermissionsEntityToResponseDto(
            role,
            permission
        )
    })
}