import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { CertificateUpdateDto, CertificateResponseDto } from "../../dtos/certificate.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface UpdateCertificateDeps {
    certificateRepository: ICertificateRepository
}

interface UpdateCertificateProps {
    id: number
    dto: CertificateUpdateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const UpdateCertificate: TUsecase<UpdateCertificateDeps, UpdateCertificateProps, CertificateResponseDto> = ({ certificateRepository }) => async ({ id, dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await certificateRepository.transaction(async (transaction) => {
        const existing = await certificateRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Certificate not found")
        }

        const certificate = await certificateRepository.update({ id, entity: dto, transaction, userId: context.user?.id })
        return CertificateResponseDto.parse(certificate)
    })
}