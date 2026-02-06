import { TPaginateQuery } from "../../../../../common/types"
import { RoleEntity } from "../../../domains/entities/role.entity"
import { IRoleRepository } from "../../../domains/repositories/role.repository"

interface PaginateRoleDeps {
    roleRepository: IRoleRepository
}

interface PaginateRoleProps extends TPaginateQuery<RoleEntity> {
}

export const PaginateRole = ({ roleRepository }: PaginateRoleDeps) => async ({ page, limit, filter, sort }: PaginateRoleProps) => {

    page = page || 1
    limit = limit || 20
    filter = filter || []
    sort = sort || []

    const result = await roleRepository.paginate({ page, limit, filter, sort })
    return result
}
