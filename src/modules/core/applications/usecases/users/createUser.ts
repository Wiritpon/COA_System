import z, { ZodIssue, ZodType } from "zod";
import { AnyDatabase, AnyTransaction } from "../../../../../common/persistents/types";
import { UserCreateEntity } from "../../../domains/entities/user.entity";
import { IUserRepository } from "../../../domains/repositories/user.repository";
import { UserCreateDto, UserResponseDto as UserResponseDto } from "../../dtos/user.dto";
import { BusinessValidationError } from "../../../../../common/errors";




interface CreateUserDeps {
    userRepository: IUserRepository
}

interface CreateUserProps {
    userCreateDto: UserCreateDto
    transaction?: AnyTransaction
}

export const CreateUser = ({ userRepository }: CreateUserDeps) => async ({ userCreateDto }: CreateUserProps) => {

    const validate = await TUserCreateDto.parseAsync(userCreateDto)
    const issues = [] as z.core.$ZodSuperRefineIssue[]

    return await userRepository.transaction(async (transaction) => {
        // Manual DB checks
        const [existingUser, existingEmail] = await Promise.all([
            userRepository.findByUsername(validate.username, transaction),
            userRepository.findByEmail(validate.email, transaction)
        ]);

        if (existingUser) {
            issues.push({ path: ["username"], message: "Username already taken", code: "custom" });
        }
        if (existingEmail) {
            issues.push({ path: ["email"], message: "Email already registered", code: "custom" });
        }

        // If we have issues, throw them as a single object
        if (issues.length > 0) {
            throw new BusinessValidationError(issues);
        }


        const { password_confirmation, ...userCreateEntity } = validate
        const user = await userRepository.create(userCreateEntity, transaction)
        console.log("user", user)
        return UserResponseDto.parse(user)
    })
}
