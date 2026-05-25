import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { TestIndicatorCreateDto, TestIndicatorResponseDto } from "../../dtos/test_indicator.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface CreateTestIndicatorDeps {
    testIndicatorRepository: ITestIndicatorRepository
}

interface CreateTestIndicatorProps {
    dto: TestIndicatorCreateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const CreateTestIndicator: TUsecase<CreateTestIndicatorDeps, CreateTestIndicatorProps, TestIndicatorResponseDto> = ({ testIndicatorRepository }) => async ({ dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const indicator = await testIndicatorRepository.create({ entity: dto, userId: context.user?.id })
    return TestIndicatorResponseDto.parse(indicator)
}