import { email, z } from 'zod'
import { BaseCreateEntity, BaseEntity, BaseUpdateEntity } from '../../../../shared/entities'


export const BaseUser = z.object({
    username: z.string().min(1, "username is requried.").max(255),
    email: z.email(),
    password: z.string().min(1, "password is requried."),
}).merge(BaseEntity)


//create user create dto from base user
export const UserCreateDto = BaseUser.merge(BaseCreateEntity).extend({
    confirm_password: z.string().min(1, "confirm password is requried."),
}).refine((data) => data.password === data.confirm_password, {
    message: "passwords do not match",
    path: ["confirm_password"],
})

//create user update dto from base user
export const UserUpdateDto = BaseUser.merge(BaseUpdateEntity).extend({
    confirm_password: z.string().min(1, "confirm password is requried."),
}).refine((data) => data.password === data.confirm_password, {
    message: "passwords do not match",
    path: ["confirm_password"],
})


export type BaseUser = z.infer<typeof BaseUser>
export type UserCreateDto = z.infer<typeof UserCreateDto>
export type UserUpdateDto = z.infer<typeof UserUpdateDto>