import { AnyTransaction } from "../../../../common/persistents/types";
import { GenericMemoryRepository } from "../../../../common/repositories/generic.memory.repository";
import { RoleEntity } from "../../domains/entities/role.entity";
import { IRoleRepository } from "../../domains/repositories/role.repository";


export class RoleMemoryRepository extends GenericMemoryRepository<RoleEntity> implements IRoleRepository {
    constructor() {
        super("Role");
    }

    async findByName(name: string, transaction: AnyTransaction): Promise<RoleEntity | null> {
        return this.data.find((role) => role.name === name) || null;
    }
}
