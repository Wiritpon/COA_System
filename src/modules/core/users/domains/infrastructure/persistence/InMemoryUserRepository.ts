import { InMemoryRepository } from "../../../../../../shared/infrastructure/persistence/InMemoryRepository";
import { IUserRepository } from "../../repositories";
import { User } from "../../types";

export class InMemoryUserRepository extends InMemoryRepository<User> implements IUserRepository {
    constructor() {
        super("User", []);
    }
}