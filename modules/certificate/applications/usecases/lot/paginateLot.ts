import { TUsecase, TPaginateQuery, TPaginateResult } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { LotResponseDto } from "../../dtos/lot.dto";
import { LotEntity } from "../../../domains/entities/lot.entity";

interface PaginateLotDeps {
    lotRepository: ILotRepository
}

interface PaginateLotProps {
    query: TPaginateQuery<LotEntity>
    context: UsecaseContext
}

export const PaginateLot: TUsecase<PaginateLotDeps, PaginateLotProps, TPaginateResult<LotResponseDto>> = ({ lotRepository }) => async ({ query, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await lotRepository.paginate({ query })

    return {
        ...result,
        data: result.data.map(lot => LotResponseDto.parse(lot))
    }
}