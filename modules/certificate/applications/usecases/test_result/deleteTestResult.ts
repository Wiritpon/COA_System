import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestResultRepository } from "../../../domains/repositories/test_result.repository";
import { TestResultResponseDto } from "../../dtos/test_result.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface DeleteTestResultDeps {
    testResultRepository: ITestResultRepository
}

interface DeleteTestResultProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const DeleteTestResult: TUsecase<DeleteTestResultDeps, DeleteTestResultProps, TestResultResponseDto> = ({ testResultRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await testResultRepository.transaction(async (transaction) => {
        const existing = await testResultRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Test result not found")
        }

        const result = await testResultRepository.delete({ id, transaction })
        return TestResultResponseDto.parse(result)
    })
}