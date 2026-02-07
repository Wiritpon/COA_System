import { TimestampEntity } from "../../../../common/domains/baseEntity";
import { AnyTransaction } from "../../../../common/persistents/types";
import { paginateFunction } from "../../../../common/repositories/generic.memory.repository";
import { TPaginateQuery, TPaginateResult } from "../../../../common/types";
import { PermissionEntity } from "../../domains/entities/permission.entity";
import { IPermissionRepository } from "../../domains/repositories/permission.repository";


export class PermissionMemoryRepository implements IPermissionRepository {
    private data: PermissionEntity[] = [];

    constructor(private readonly entityName: string = "Permission") {

    }

    async transaction<ANY>(callback: (transaction: AnyTransaction) => Promise<ANY>): Promise<ANY> {
        return await callback({} as any);
    }

    async create(entity: Omit<PermissionEntity, keyof TimestampEntity>, transaction?: AnyTransaction): Promise<PermissionEntity> {
        //check name is unique
        const existing = this.data.find(row => row.name === entity.name);
        if (existing) {
            throw new Error(`${this.entityName} name already exists`);
        }
        const row: PermissionEntity = {
            ...entity,
            createdAt: new Date(),
            updatedAt: new Date(),
        } as PermissionEntity
        this.data.push(row);
        return row;
    }
    async update(name: PermissionEntity["name"], entity: Partial<Omit<PermissionEntity, keyof TimestampEntity>>, transaction?: AnyTransaction): Promise<PermissionEntity> {
        const existing = this.data.find(row => row.name === name);
        if (!existing) {
            throw new Error(`${this.entityName} not found`);
        }
        const row: PermissionEntity = {
            ...existing,
            ...entity,
        } as PermissionEntity
        this.data = this.data.map(row => row.name === name ? row : row);
        return row;
    }
    async delete(name: PermissionEntity["name"], transaction?: AnyTransaction): Promise<PermissionEntity> {
        //delete entity by name
        const existing = this.data.find(row => row.name === name);
        if (!existing) {
            throw new Error(`${this.entityName} not found`);
        }
        this.data = this.data.filter(row => row.name !== name);
        const row = existing;
        return row;
    }
    async findById(name: PermissionEntity["name"], transaction?: AnyTransaction): Promise<PermissionEntity | null> {
        const existing = this.data.find(row => row.name === name);
        if (!existing) {
            return null;
        }
        return existing;
    }
    async findAll(transaction?: AnyTransaction): Promise<PermissionEntity[]> {
        return this.data;
    }
    async paginate(query: TPaginateQuery<PermissionEntity>, transaction?: AnyTransaction): Promise<TPaginateResult<PermissionEntity>> {
        return paginateFunction(this.data, query);
    }

}