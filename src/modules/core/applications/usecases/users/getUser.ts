import { status } from "elysia"
import { IRoleUserRepository } from "../../../domains/repositories/role_user.repository"
import { IUserRepository } from "../../../domains/repositories/user.repository"
import { UserWithRolesResponseDto } from "../../dtos/user.aggs.dto"
import { UserResponseDto } from "../../dtos/user.dto"

interface GetUserProps {
    id: number
}
interface GetUserDeps {
    userRepository: IUserRepository
}

export const GetUser = (deps: GetUserDeps) => async ({ id }: GetUserProps) => {
    let user = await deps.userRepository.findById({ id })
    if (!user) {
        throw status(404, "User not found")
    }
    return UserResponseDto.parse(user)
}

interface GetUserWithRolesDeps {
    userRepository: IUserRepository
    roleUserRepository: IRoleUserRepository
}

export const GetUserWithRoles = (deps: GetUserWithRolesDeps) => async ({ id }: GetUserProps) => {
    let user = await deps.userRepository.findById({ id })
    let roles = await deps.roleUserRepository.findRolesByUserId({ id })
    return UserWithRolesResponseDto.parse({
        ...user,
        roles: roles
    })
}