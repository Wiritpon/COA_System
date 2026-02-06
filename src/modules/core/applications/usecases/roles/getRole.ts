import { IRoleRepository } from "../../../domains/repositories/role.repository"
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
