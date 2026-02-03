import z, { ZodType } from "zod";
import { UserEntity, UserUpdateEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";
import { AnyTransaction } from "../../../../../common/persistents/types";
import { BusinessValidationError } from "../../../../../common/errors";
import { UserResponseDto } from "../../dtos/user.dto";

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
    const issues = [] as z.core.$ZodSuperRefineIssue[]
    const validate = await UserUpdateDto.parseAsync(userUpdateDto)

    return await userRepository.transaction(async (transaction) => {
        //check user not found here
        const checkuser = await userRepository.findById(id, transaction)
        if (!checkuser) {
            throw new Error("User not found")
        }

        const [existingUser, existingEmail] = await Promise.all([
            userRepository.findByUsername(validate.username, transaction),
            userRepository.findByEmail(validate.email, transaction)
        ]);

        if (existingUser && existingUser.id !== id) {
            issues.push({ path: ["username"], message: "Username already exists", code: "custom" })
        }
        if (existingEmail && existingEmail.id !== id) {
            issues.push({ path: ["email"], message: "Email already exists", code: "custom" })
        }


        if (issues.length > 0) {
            throw new BusinessValidationError(issues)
        }

        const { password_confirmation, ...userUpdateEntity } = validate
        const user = await userRepository.update(id, userUpdateEntity, transaction)
        return UserResponseDto.parse(user)
    })
}