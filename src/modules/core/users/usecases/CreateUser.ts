import { IUserRepository } from "../domains/repositories";
import { User } from "../domains/types";

export const CreateUser = (userRepository: IUserRepository) => {
    return async (user: User) => {
        const existingUser = await userRepository.findById(user.id);
        if (existingUser) {
            throw new Error("User already exists");
        }
        return await userRepository.create(user);
    }
}