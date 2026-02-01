import { GenericMemoryRepository } from "../../../../common/repositories/generic.memory.repository";
import { RoleEntity } from "../../domains/entities/role.entity";
import { IRoleRepository } from "../../domains/repositories/role.repository";


export class RoleMemoryRepository extends GenericMemoryRepository<RoleEntity> implements IRoleRepository {
    constructor() {
        super("Role");
    }
}
