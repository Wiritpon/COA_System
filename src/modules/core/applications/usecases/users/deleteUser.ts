import { UserEntity } from "../../../domains/entities/user.entity"
import { IUserRepository } from "../../../domains/repositories/user.repository"
import { UserResponseDto } from "../../dtos/user.dto"

interface DeleteUserDeps {
    userRepository: IUserRepository
}

interface DeleteUserProps {
    id: UserEntity['id']
}

export const DeleteUser = ({ userRepository }: DeleteUserDeps) => async ({ id }: DeleteUserProps) => {
    return await userRepository.transaction(async (transaction) => {
        const user = await userRepository.findById(id, transaction)
        if (!user) {
            throw new Error("User not found")
        }
        let deletedUser = await userRepository.delete(id, transaction)
        return UserResponseDto.parse(deletedUser)
    })
}