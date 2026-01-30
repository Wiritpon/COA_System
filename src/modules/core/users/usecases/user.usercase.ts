import { TPaginateQuery } from "../../../../shared/types"
import { BaseUser, UserCreateDto, UserUpdateDto } from "../domain/entities"
import { IUserRepository } from "../domain/repository.interface"

export const CreateUserUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (user: UserCreateDto) => {

        let checkEmail = await userRepository.findByEmail(user.email)
        let checkUsername = await userRepository.findByUsername(user.username)

        if (checkEmail) {
            throw new Error("Email already exists")
        }
        if (checkUsername) {
            throw new Error("Username already exists")
        }

        const createdUser = await userRepository.create(user)
        return createdUser
    }
}

export const UpdateUserUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (id: number, user: UserUpdateDto) => {

        let checkEmail = await userRepository.findByEmail(user.email)
        let checkUsername = await userRepository.findByUsername(user.username)

        if (checkEmail && checkEmail.id != id) {
            throw new Error("Email already exists")
        }
        if (checkUsername && checkUsername.id != id) {
            throw new Error("Username already exists")
        }

        const updatedUser = await userRepository.update(id, user)
        return updatedUser
    }
}

export const DeleteUserUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (id: number) => {
        const deletedUser = await userRepository.delete(id)
        return deletedUser
    }
}

export const FilterUserUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (query: TPaginateQuery<BaseUser>) => {
        const users = await userRepository.paginate(query)
        return users
    }
}

export const GetUserByIdUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (id: number) => {
        const user = await userRepository.findById(id)
        return user
    }
}

export const GetUserByEmailUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (email: string) => {
        const user = await userRepository.findByEmail(email)
        return user
    }
}

export const GetUserByUsernameUseCase = ({
    userRepository }: { userRepository: IUserRepository }) => {
    return async (username: string) => {
        const user = await userRepository.findByUsername(username)
        return user
    }
}