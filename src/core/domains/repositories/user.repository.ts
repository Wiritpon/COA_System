import { IRepository } from "../../../shared/repository";
import { UserEntity } from "../entities/user.entity";

export interface IUserRepository extends IRepository<UserEntity> {

}
