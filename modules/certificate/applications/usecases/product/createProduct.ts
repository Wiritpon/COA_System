import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { ProductCreateDto, ProductResponseDto } from "../../dtos/product.dto";
import { BusinessValidationError } from "../../../../../src/common/errors";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface CreateProductDeps {
    productRepository: IProductRepository
}

interface CreateProductProps {
    dto: ProductCreateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const CreateProduct: TUsecase<CreateProductDeps, CreateProductProps, ProductResponseDto> = ({ productRepository }) => async ({ dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await productRepository.transaction(async (transaction) => {
        const existing = await productRepository.findByName({ productName: dto.productName, transaction })

        if (existing) {
            throw new BusinessValidationError([{ path: ["productName"], message: "Product name already exists", code: "custom" }])
        }

        const product = await productRepository.create({ entity: dto, transaction, userId: context.user?.id })
        return ProductResponseDto.parse(product)
    })
}