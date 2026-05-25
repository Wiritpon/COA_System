import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { CertificateResponseDto } from "../../dtos/certificate.dto";

interface GetCertificateDeps {
    certificateRepository: ICertificateRepository
}

interface GetCertificateProps {
    id: number
    context: UsecaseContext
}

export const GetCertificate: TUsecase<GetCertificateDeps, GetCertificateProps, CertificateResponseDto> = ({ certificateRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const certificate = await certificateRepository.findById({ id })
    if (!certificate) {
        throw new Error("Certificate not found")
    }

    return CertificateResponseDto.parse(certificate)
}