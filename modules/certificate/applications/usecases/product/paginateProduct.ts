import { TUsecase, TPaginateQuery, TPaginateResult } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { ProductResponseDto } from "../../dtos/product.dto";
import { ProductEntity } from "../../../domains/entities/product.entity";

interface PaginateProductDeps {
    productRepository: IProductRepository
}

interface PaginateProductProps {
    query: TPaginateQuery<ProductEntity>
    context: UsecaseContext
}

export const PaginateProduct: TUsecase<PaginateProductDeps, PaginateProductProps, TPaginateResult<ProductResponseDto>> = ({ productRepository }) => async ({ query, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await productRepository.paginate({ query })

    return {
        ...result,
        data: result.data.map(product => ProductResponseDto.parse(product))
    }
}