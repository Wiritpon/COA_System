import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { LotResponseDto } from "../../dtos/lot.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface GetLotDeps {
    lotRepository: ILotRepository
}

interface GetLotProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const GetLot: TUsecase<GetLotDeps, GetLotProps, LotResponseDto> = ({ lotRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const lot = await lotRepository.findById({ id })
    if (!lot) {
        throw new Error("Lot not found")
    }

    return LotResponseDto.parse(lot)
}