//in memory role repository
import { Role } from "../../types";
import { IRoleRepository } from "../../repository";
import { InMemoryRepository } from "../../../../../shared/infrastructure/persistence/InMemoryRepository";


export class InmemoryRoleRepository extends InMemoryRepository<Role> implements IRoleRepository {
    constructor() {
        super("Role", []);
    }


}