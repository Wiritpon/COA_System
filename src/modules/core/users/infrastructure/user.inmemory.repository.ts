import { InMemoryRepository } from "../../../../shared/infrastructure/persistence/InMemoryRepository";
import { BaseUser, UserCreateDto, UserUpdateDto } from "../domain/entities";
import { IUserRepository } from "../domain/repository.interface";

export class InMemoryUserRepository extends InMemoryRepository<BaseUser, UserCreateDto, UserUpdateDto> implements IUserRepository {

    constructor() {
        super("User", [])
    }

    async findByEmail(email: string): Promise<BaseUser | null> {
        const user = this.data.find((e) => e.email === email);
        if (!user) {
            return null;
        }
        return user;
    }
    async findByUsername(username: string): Promise<BaseUser | null> {
        const user = this.data.find((e) => e.username === username);
        if (!user) {
            throw new Error(`${this.entityName} not found`);
        }
        return user;
    }
}