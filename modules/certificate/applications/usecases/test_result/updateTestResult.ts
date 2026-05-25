import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestResultRepository } from "../../../domains/repositories/test_result.repository";
import { TestResultUpdateDto, TestResultResponseDto } from "../../dtos/test_result.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface UpdateTestResultDeps {
    testResultRepository: ITestResultRepository
}

interface UpdateTestResultProps {
    id: number
    dto: TestResultUpdateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const UpdateTestResult: TUsecase<UpdateTestResultDeps, UpdateTestResultProps, TestResultResponseDto> = ({ testResultRepository }) => async ({ id, dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await testResultRepository.transaction(async (transaction) => {
        const existing = await testResultRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Test result not found")
        }

        const result = await testResultRepository.update({ id, entity: dto, transaction, userId: context.user?.id })
        return TestResultResponseDto.parse(result)
    })
}