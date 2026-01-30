import { IRepository } from "../../../../shared/repository";
import { BaseUser, UserCreateDto } from "./entities";

export interface IUserRepository extends IRepository<BaseUser, UserCreateDto> {

    findByEmail(email: string): Promise<BaseUser | null>
    findByUsername(username: string): Promise<BaseUser | null>
}