import z, { ZodType } from "zod";
import { UserEntity, UserUpdateEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";
import { AnyTransaction } from "../../../../../common/persistents/types";

export const UserUpdateDto = z.object({
    username: z.string().min(1, "Username is required"),
    email: z.email().min(1, "Email is required"),
    password: z.string().min(1, "Password is required").optional(),
    password_confirmation: z.string().min(1, "Password Confirmation is required").optional()
}).refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
}) satisfies ZodType<UserUpdateEntity>


interface UpdateUserDeps {
    userRepository: IUserRepository
}

interface UpdateUserProps {
    id: UserEntity["id"],
    userUpdateDto: z.infer<typeof UserUpdateDto>
    transaction?: AnyTransaction
}

export const UpdateUser = ({ userRepository }: UpdateUserDeps) => async ({ id, userUpdateDto }: UpdateUserProps) => {
    return await userRepository.transaction(async (transaction) => {
        const asyncUpdateUserDto = UserUpdateDto.superRefine(async (data, ctx) => {
            const user = await userRepository.findByUsername(data.username, transaction)
            if (user && user.id !== id) {
                ctx.addIssue({
                    code: "custom",
                    message: "Username already exists",
                    path: ["username"]
                })
            }
        }).superRefine(async (data, ctx) => {
            const user = await userRepository.findByEmail(data.email, transaction)
            if (user && user.id !== id) {
                ctx.addIssue({
                    code: "custom",
                    message: "Email already exists",
                    path: ["email"]
                })
            }
        })
        //check user not found here
        const checkuser = await userRepository.findById(id, transaction)
        if (!checkuser) {
            throw new Error("User not found")
        }

        const validate = await asyncUpdateUserDto.parseAsync(userUpdateDto)
        const { password_confirmation, ...userUpdateEntity } = validate
        const user = await userRepository.update(id, userUpdateEntity, transaction)
        return user
    })
}