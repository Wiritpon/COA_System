import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { LotUpdateDto, LotResponseDto } from "../../dtos/lot.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface UpdateLotDeps {
    lotRepository: ILotRepository
}

interface UpdateLotProps {
    id: number
    dto: LotUpdateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const UpdateLot: TUsecase<UpdateLotDeps, UpdateLotProps, LotResponseDto> = ({ lotRepository }) => async ({ id, dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await lotRepository.transaction(async (transaction) => {
        const existing = await lotRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Lot not found")
        }

        const lot = await lotRepository.update({ id, entity: dto, transaction, userId: context.user?.id })
        return LotResponseDto.parse(lot)
    })
}