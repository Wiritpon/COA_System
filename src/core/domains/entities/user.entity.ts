import { BaseEntity } from "../../../shared/domains/baseEntity";

export type UserEntity = {
    username: string;
    email: string;
    password: string;
} & BaseEntity

export type UserCreateEntity = Omit<UserEntity, keyof BaseEntity>
export type UserUpdateEntity = Partial<Omit<UserEntity, keyof BaseEntity>>