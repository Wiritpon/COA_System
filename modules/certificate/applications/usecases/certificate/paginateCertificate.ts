import { TUsecase, TPaginateQuery, TPaginateResult } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { CertificateResponseDto } from "../../dtos/certificate.dto";
import { CertificateEntity } from "../../../domains/entities/certificate.entity";

interface PaginateCertificateDeps {
    certificateRepository: ICertificateRepository
}

interface PaginateCertificateProps {
    query: TPaginateQuery<CertificateEntity>
    context: UsecaseContext
}

export const PaginateCertificate: TUsecase<PaginateCertificateDeps, PaginateCertificateProps, TPaginateResult<CertificateResponseDto>> = ({ certificateRepository }) => async ({ query, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await certificateRepository.paginate({ query })

    return {
        ...result,
        data: result.data.map(certificate => CertificateResponseDto.parse(certificate))
    }
}