import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";
import { LotEntity } from "../entities/lot.entity";

export interface ILotRepository extends ITransactionalRepository<LotEntity> {
    findByProductId(props: { productId: number, transaction?: any }): Promise<LotEntity[]>;
    findByLotNumber(props: { lotNumber: string, transaction?: any }): Promise<LotEntity | null>;
}