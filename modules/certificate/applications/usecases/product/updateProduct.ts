import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { ProductUpdateDto, ProductResponseDto } from "../../dtos/product.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface UpdateProductDeps {
    productRepository: IProductRepository
}

interface UpdateProductProps {
    id: number
    dto: ProductUpdateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const UpdateProduct: TUsecase<UpdateProductDeps, UpdateProductProps, ProductResponseDto> = ({ productRepository }) => async ({ id, dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await productRepository.transaction(async (transaction) => {
        const existing = await productRepository.findById({ id, transaction })

        if (!existing) {
            throw new Error("Product not found")
        }

        const product = await productRepository.update({ id, entity: dto, transaction, userId: context.user?.id })
        return ProductResponseDto.parse(product)
    })
}