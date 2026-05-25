import { TUsecase, TPaginateQuery, TPaginateResult } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { TestIndicatorResponseDto } from "../../dtos/test_indicator.dto";
import { TestIndicatorEntity } from "../../../domains/entities/test_indicator.entity";

interface PaginateTestIndicatorDeps {
    testIndicatorRepository: ITestIndicatorRepository
}

interface PaginateTestIndicatorProps {
    query: TPaginateQuery<TestIndicatorEntity>
    context: UsecaseContext
}

export const PaginateTestIndicator: TUsecase<PaginateTestIndicatorDeps, PaginateTestIndicatorProps, TPaginateResult<TestIndicatorResponseDto>> = ({ testIndicatorRepository }) => async ({ query, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await testIndicatorRepository.paginate({ query })

    return {
        ...result,
        data: result.data.map(indicator => TestIndicatorResponseDto.parse(indicator))
    }
}