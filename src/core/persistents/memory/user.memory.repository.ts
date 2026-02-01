import { GenericMemoryRepository } from "../../../shared/persistents/memory.utils";
import { UserEntity } from "../../domains/entities/user.entity";
import { IUserRepository } from "../../domains/repositories/user.repository";


export class UserMemoryRepository extends GenericMemoryRepository<UserEntity> implements IUserRepository {
    constructor() {
        super("User");
    }
}
