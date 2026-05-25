import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { LotResponseDto } from "../../dtos/lot.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface DeleteLotDeps {
    lotRepository: ILotRepository
}

interface DeleteLotProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const DeleteLot: TUsecase<DeleteLotDeps, DeleteLotProps, LotResponseDto> = ({ lotRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await lotRepository.transaction(async (transaction) => {
        const existing = await lotRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Lot not found")
        }

        const lot = await lotRepository.delete({ id, transaction })
        return LotResponseDto.parse(lot)
    })
}