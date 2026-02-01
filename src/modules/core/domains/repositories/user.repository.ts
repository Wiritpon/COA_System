import { ITransactionalRepository } from "../../../../common/repositories/repository.interface";
import { UserEntity } from "../entities/user.entity";

export interface IUserRepository extends ITransactionalRepository<UserEntity> {

}
