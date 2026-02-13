import { IPermissionRoleRepository } from "../../../domains/repositories/permission_role.repository"
import { IRoleRepository } from "../../../domains/repositories/role.repository"
import { RoleWithPermissionsEntityToResponseDto } from "../../dtos/role.aggs.dto"
import { RoleResponseDto } from "../../dtos/role.dto"
import { IRoleModuleRepository } from "../../../domains/repositories/role_module.repository"

interface GetRoleDeps {
    roleRepository: IRoleRepository
}
interface GetRoleProps {
    id: number
}
export const GetRole = ({ roleRepository }: GetRoleDeps) => async ({ id }: GetRoleProps) => {
    const role = await roleRepository.findById({ id })
    if (!role) {
        throw new Error("Role not found")
    }
    return RoleResponseDto.parse(role)
}


interface GetRoleWithPermissionsDeps {
    roleRepository: IRoleRepository
    permissionRoleRepository: IPermissionRoleRepository
    roleModuleRepository: IRoleModuleRepository
}
interface GetRoleWithPermissionsProps {
    id: number
}



export const GetRoleWithPermissions = ({ roleRepository, permissionRoleRepository, roleModuleRepository }: GetRoleWithPermissionsDeps) => async ({ id }: GetRoleWithPermissionsProps) => {
    const role = await roleRepository.findById({ id })
    if (!role) {
        throw new Error("Role not found")
    }
    const permissions = await permissionRoleRepository.findPermissionsByRoleId({ role_id: id })
    const modules = await roleModuleRepository.getModulesByRoleId({ roleId: id })
    return RoleWithPermissionsEntityToResponseDto(role, permissions, modules)
}