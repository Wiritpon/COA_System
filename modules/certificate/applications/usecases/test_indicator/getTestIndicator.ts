import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { TestIndicatorResponseDto } from "../../dtos/test_indicator.dto";

interface GetTestIndicatorDeps {
    testIndicatorRepository: ITestIndicatorRepository
}

interface GetTestIndicatorProps {
    id: number
    context: UsecaseContext
}

export const GetTestIndicator: TUsecase<GetTestIndicatorDeps, GetTestIndicatorProps, TestIndicatorResponseDto> = ({ testIndicatorRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const indicator = await testIndicatorRepository.findById({ id })
    if (!indicator) {
        throw new Error("Test indicator not found")
    }

    return TestIndicatorResponseDto.parse(indicator)
}