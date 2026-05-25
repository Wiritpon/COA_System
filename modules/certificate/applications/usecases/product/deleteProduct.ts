import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { ProductResponseDto } from "../../dtos/product.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface DeleteProductDeps {
    productRepository: IProductRepository
}

interface DeleteProductProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const DeleteProduct: TUsecase<DeleteProductDeps, DeleteProductProps, ProductResponseDto> = ({ productRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await productRepository.transaction(async (transaction) => {
        const existing = await productRepository.findById({ id, transaction })

        if (!existing) {
            throw new Error("Product not found")
        }

        const product = await productRepository.delete({ id, transaction })
        return ProductResponseDto.parse(product)
    })
}