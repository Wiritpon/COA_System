import { IRepository } from "../../../../shared/repository";
import { BaseUser, UserCreateDto, UserUpdateDto } from "./entities";

export interface IUserRepository extends IRepository<BaseUser, UserCreateDto, UserUpdateDto> {

    findByEmail(email: string): Promise<BaseUser | null>
    findByUsername(username: string): Promise<BaseUser | null>
}