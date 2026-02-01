import { GenericMemoryRepository } from "../../../shared/persistents/memory.utils";
import { RoleEntity } from "../../domains/entities/role.entity";
import { IRoleRepository } from "../../domains/repositories/role.repository";


export class RoleMemoryRepository extends GenericMemoryRepository<RoleEntity> implements IRoleRepository {
    constructor() {
        super("Role");
    }
}
