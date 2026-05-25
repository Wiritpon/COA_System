import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { CertificateResponseDto } from "../../dtos/certificate.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface DeleteCertificateDeps {
    certificateRepository: ICertificateRepository
}

interface DeleteCertificateProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const DeleteCertificate: TUsecase<DeleteCertificateDeps, DeleteCertificateProps, CertificateResponseDto> = ({ certificateRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await certificateRepository.transaction(async (transaction) => {
        const existing = await certificateRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Certificate not found")
        }

        const certificate = await certificateRepository.delete({ id, transaction })
        return CertificateResponseDto.parse(certificate)
    })
}