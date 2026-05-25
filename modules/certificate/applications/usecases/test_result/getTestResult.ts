import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestResultRepository } from "../../../domains/repositories/test_result.repository";
import { TestResultResponseDto } from "../../dtos/test_result.dto";

interface GetTestResultDeps {
    testResultRepository: ITestResultRepository
}

interface GetTestResultProps {
    id: number
    context: UsecaseContext
}

export const GetTestResult: TUsecase<GetTestResultDeps, GetTestResultProps, TestResultResponseDto> = ({ testResultRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await testResultRepository.findById({ id })
    if (!result) {
        throw new Error("Test result not found")
    }

    return TestResultResponseDto.parse(result)
}