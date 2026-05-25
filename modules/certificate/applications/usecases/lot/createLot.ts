import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { ILotRepository } from "../../../domains/repositories/lot.repository";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { LotCreateDto, LotResponseDto } from "../../dtos/lot.dto";
import { BusinessValidationError } from "../../../../../src/common/errors";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface CreateLotDeps {
    lotRepository: ILotRepository
    productRepository: IProductRepository
}

interface CreateLotProps {
    dto: LotCreateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const CreateLot: TUsecase<CreateLotDeps, CreateLotProps, LotResponseDto> = ({ lotRepository, productRepository }) => async ({ dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await lotRepository.transaction(async (transaction) => {
        const product = await productRepository.findById({ id: dto.productId, transaction })
        if (!product) {
            throw new BusinessValidationError([{ path: ["productId"], message: "Product not found", code: "custom" }])
        }

        const existing = await lotRepository.findByLotNumber({ lotNumber: dto.lotNumber, transaction })
        if (existing) {
            throw new BusinessValidationError([{ path: ["lotNumber"], message: "Lot number already exists", code: "custom" }])
        }

        const lot = await lotRepository.create({ entity: dto, transaction, userId: context.user?.id })
        return LotResponseDto.parse(lot)
    })
}