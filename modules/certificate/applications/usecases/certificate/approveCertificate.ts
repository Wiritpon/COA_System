import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { CertificateResponseDto } from "../../dtos/certificate.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface ApproveCertificateDeps {
    certificateRepository: ICertificateRepository
}

interface ApproveCertificateProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const ApproveCertificate: TUsecase<ApproveCertificateDeps, ApproveCertificateProps, CertificateResponseDto> = ({ certificateRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await certificateRepository.transaction(async (transaction) => {
        const existing = await certificateRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Certificate not found")
        }

        if (existing.approvedAt) {
            throw new Error("Certificate already approved")
        }

        const user = context.user as any
        const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'Unknown'
        const position = user?.position ?? ''

        const certificate = await certificateRepository.approve({
            id,
            employeeId: context.user?.id ?? 0,
            approvedBy: fullName,
            approvedPosition: position,
            transaction
        })
        return CertificateResponseDto.parse(certificate)
    })
}