import { GenericMemoryRepository } from "../../../../common/repositories/generic.memory.repository";
import { UserEntity } from "../../domains/entities/user.entity";
import { IUserRepository } from "../../domains/repositories/user.repository";


export class UserMemoryRepository extends GenericMemoryRepository<UserEntity> implements IUserRepository {
    constructor() {
        super("User");
    }

    async findByUsername(username: string): Promise<UserEntity | null> {
        return this.data.find((user) => user.username === username) || null
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        return this.data.find((user) => user.email === email) || null
    }
}
