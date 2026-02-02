import z, { ZodType } from "zod";
import { AnyDatabase, AnyTransaction } from "../../../../../common/persistents/types";
import { UserCreateEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";


export const UserCreateDto = z.object({
    username: z.string().min(1, "Username is required"),
    email: z.email().min(1, "Email is required"),
    password: z.string().min(1, "Password is required"),
    password_confirmation: z.string().min(1, "Password Confirmation is required")
}).refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match",
    path: ["password_confirmation"],
}) satisfies ZodType<UserCreateEntity>

export type UserCreateDto = z.infer<typeof UserCreateDto>

interface CreateUserDeps {
    userRepository: IUserRepository
}

interface CreateUserProps {
    userCreateDto: UserCreateDto
    transaction?: AnyTransaction
}

export const CreateUser = ({ userRepository }: CreateUserDeps) => async ({ userCreateDto }: CreateUserProps) => {
    return await userRepository.transaction(async (transaction) => {
        const asyncCreateUserDto = UserCreateDto.superRefine(async (data, ctx) => {
            const user = await userRepository.findByUsername(data.username, transaction)
            if (user) {
                ctx.addIssue({
                    code: "custom",
                    message: "Username already exists",
                    path: ["username"],
                })
            }
        }).superRefine(async (data, ctx) => {
            const user = await userRepository.findByEmail(data.email, transaction)
            if (user) {
                ctx.addIssue({
                    code: "custom",
                    message: "Email already exists",
                    path: ["email"],
                })
            }
        })

        const validate = await asyncCreateUserDto.parseAsync(userCreateDto)

        const { password_confirmation, ...userCreateEntity } = validate
        const user = await userRepository.create(userCreateEntity, transaction)
        return user
    })
}
