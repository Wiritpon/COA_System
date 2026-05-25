import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { TestIndicatorUpdateDto, TestIndicatorResponseDto } from "../../dtos/test_indicator.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface UpdateTestIndicatorDeps {
    testIndicatorRepository: ITestIndicatorRepository
}

interface UpdateTestIndicatorProps {
    id: number
    dto: TestIndicatorUpdateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const UpdateTestIndicator: TUsecase<UpdateTestIndicatorDeps, UpdateTestIndicatorProps, TestIndicatorResponseDto> = ({ testIndicatorRepository }) => async ({ id, dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await testIndicatorRepository.transaction(async (transaction) => {
        const existing = await testIndicatorRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Test indicator not found")
        }

        const indicator = await testIndicatorRepository.update({ id, entity: dto, transaction, userId: context.user?.id })
        return TestIndicatorResponseDto.parse(indicator)
    })
}