import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { TestIndicatorResponseDto } from "../../dtos/test_indicator.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface DeleteTestIndicatorDeps {
    testIndicatorRepository: ITestIndicatorRepository
}

interface DeleteTestIndicatorProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const DeleteTestIndicator: TUsecase<DeleteTestIndicatorDeps, DeleteTestIndicatorProps, TestIndicatorResponseDto> = ({ testIndicatorRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await testIndicatorRepository.transaction(async (transaction) => {
        const existing = await testIndicatorRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Test indicator not found")
        }

        const indicator = await testIndicatorRepository.delete({ id, transaction })
        return TestIndicatorResponseDto.parse(indicator)
    })
}