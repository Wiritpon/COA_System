import { IRoleRepository } from "../../../domains/repositories/role.repository"
import { RoleResponseDto } from "../../dtos/role.dto"

interface GetRolesDeps {
    roleRepository: IRoleRepository
}
interface GetRolesProps {

}
export const GetRoles = ({ roleRepository }: GetRolesDeps) => async ({ }: GetRolesProps) => {
    let roles = await roleRepository.findAll()
    return roles.map(role => RoleResponseDto.parse(role))

}