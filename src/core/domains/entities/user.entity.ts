import { BaseEntity } from "../../../shared/domains/baseEntity";

export type UserBaseEntity = {
    username: string;
    email: string;
    password: string;
}

export type UserEntity = UserBaseEntity & BaseEntity

export type UserCreateEntity = UserBaseEntity

export type UserUpdateEntity = Partial<UserBaseEntity>