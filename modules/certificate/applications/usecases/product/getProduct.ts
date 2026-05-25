import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { ProductResponseDto } from "../../dtos/product.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface GetProductDeps {
    productRepository: IProductRepository
}

interface GetProductProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const GetProduct: TUsecase<GetProductDeps, GetProductProps, ProductResponseDto> = ({ productRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const product = await productRepository.findById({ id })

    if (!product) {
        throw new Error("Product not found")
    }

    return ProductResponseDto.parse(product)
}