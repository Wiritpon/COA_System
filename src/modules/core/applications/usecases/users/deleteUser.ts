import { UserEntity } from "../../../domains/entities/user.entity"
import { IUserRepository } from "../../../domains/repositories/user.repository"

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
        return await userRepository.delete(id, transaction)
    })
}