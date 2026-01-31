import { GenericMemoryRepository } from "../../../shared/repository";
import { UserEntity } from "../../domains/entities/user.entity";
import { IUserRepository } from "../../domains/repositories/user.repository";


export class UserMemoryRepository extends GenericMemoryRepository<UserEntity> implements IUserRepository { }
