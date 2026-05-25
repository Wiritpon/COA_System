import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ITestResultRepository } from "../../../domains/repositories/test_result.repository";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { TestResultCreateDto, TestResultResponseDto } from "../../dtos/test_result.dto";
import { BusinessValidationError } from "../../../../../src/common/errors";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface CreateTestResultDeps {
    testResultRepository: ITestResultRepository
    certificateRepository: ICertificateRepository
    testIndicatorRepository: ITestIndicatorRepository
}

interface CreateTestResultProps {
    dto: TestResultCreateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const CreateTestResult: TUsecase<CreateTestResultDeps, CreateTestResultProps, TestResultResponseDto> = ({ testResultRepository, certificateRepository, testIndicatorRepository }) => async ({ dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await testResultRepository.transaction(async (transaction) => {
        // ตรวจสอบ certificateId เฉพาะกรณีที่มีค่า
        if (dto.certificateId) {
            const certificate = await certificateRepository.findById({ id: dto.certificateId, transaction })
            if (!certificate) {
                throw new BusinessValidationError([{ path: ["certificateId"], message: "Certificate not found", code: "custom" }])
            }
        }

        // ตรวจสอบ indicatorId เฉพาะกรณีที่มีค่า
        if (dto.indicatorId) {
            const indicator = await testIndicatorRepository.findById({ id: dto.indicatorId, transaction })
            if (!indicator) {
                throw new BusinessValidationError([{ path: ["indicatorId"], message: "Test indicator not found", code: "custom" }])
            }
        }

        const result = await testResultRepository.create({ entity: dto, transaction, userId: context.user?.id })
        return TestResultResponseDto.parse(result)
    })
}