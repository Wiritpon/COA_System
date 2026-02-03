import z, { ZodType } from "zod"
import { UserCreateEntity, UserEntity } from "../../domains/entities/user.entity"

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


export const UserResponseDto = z.object({
    id: z.number(),
    username: z.string(),
    email: z.string(),
    createdAt: z.date(),
} satisfies Partial<Record<keyof UserEntity, unknown>>)

export type UserResponseDto = z.infer<typeof UserResponseDto>