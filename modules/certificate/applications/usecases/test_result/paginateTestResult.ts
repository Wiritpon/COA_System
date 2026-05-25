import { TUsecase, TPaginateQuery, TPaginateResult } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestResultRepository } from "../../../domains/repositories/test_result.repository";
import { TestResultResponseDto } from "../../dtos/test_result.dto";
import { TestResultEntity } from "../../../domains/entities/test_result.entity";

interface PaginateTestResultDeps {
    testResultRepository: ITestResultRepository
}

interface PaginateTestResultProps {
    query: TPaginateQuery<TestResultEntity>
    context: UsecaseContext
}

export const PaginateTestResult: TUsecase<PaginateTestResultDeps, PaginateTestResultProps, TPaginateResult<TestResultResponseDto>> = ({ testResultRepository }) => async ({ query, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await testResultRepository.paginate({ query })

    return {
        ...result,
        data: result.data.map(item => TestResultResponseDto.parse(item))
    }
}