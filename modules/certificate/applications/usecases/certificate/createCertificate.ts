import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { CertificateCreateDto, CertificateResponseDto } from "../../dtos/certificate.dto";
import { BusinessValidationError } from "../../../../../src/common/errors";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface CreateCertificateDeps {
    certificateRepository: ICertificateRepository
    lotRepository: ILotRepository
}

interface CreateCertificateProps {
    dto: CertificateCreateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const CreateCertificate: TUsecase<CreateCertificateDeps, CreateCertificateProps, CertificateResponseDto> = ({ certificateRepository, lotRepository }) => async ({ dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await certificateRepository.transaction(async (transaction) => {
        const lot = await lotRepository.findById({ id: dto.lotId, transaction })
        if (!lot) {
            throw new BusinessValidationError([{ path: ["lotId"], message: "Lot not found", code: "custom" }])
        }

        const certificate = await certificateRepository.create({ entity: dto, transaction, userId: context.user?.id })
        return CertificateResponseDto.parse(certificate)
    })
}