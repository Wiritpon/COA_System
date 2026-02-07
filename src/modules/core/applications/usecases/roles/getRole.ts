import { IPermissionRoleRepository } from "../../../domains/repositories/permission_role.repository"
import { IRoleRepository } from "../../../domains/repositories/role.repository"
import { RoleWithPermissionsEntityToResponseDto } from "../../dtos/role.aggs.dto"
import { RoleResponseDto } from "../../dtos/role.dto"

interface GetRoleDeps {
    roleRepository: IRoleRepository
}
interface GetRoleProps {
    id: number
}
export const GetRole = ({ roleRepository }: GetRoleDeps) => async ({ id }: GetRoleProps) => {
    const role = await roleRepository.findById(id)
    if (!role) {
        throw new Error("Role not found")
    }
    return RoleResponseDto.parse(role)
}


interface GetRoleWithPermissionsDeps {
    roleRepository: IRoleRepository
    permissionRoleRepository: IPermissionRoleRepository
}
interface GetRoleWithPermissionsProps {
    id: number
}



export const GetRoleWithPermissions = ({ roleRepository, permissionRoleRepository }: GetRoleWithPermissionsDeps) => async ({ id }: GetRoleWithPermissionsProps) => {
    return roleRepository.transaction(async (tx) => {
        const role = await roleRepository.findById(id)
        if (!role) {
            throw new Error("Role not found")
        }
        const permissions = await permissionRoleRepository.findPermissionsByRoleId(id, tx)
        return RoleWithPermissionsEntityToResponseDto(role, permissions)
    })
}