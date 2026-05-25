import { TUsecase, TPaginateQuery, TPaginateResult } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductTestSpecRepository } from "../../../domains/repositories/product_test_spec.repository";
import { ProductTestSpecResponseDto } from "../../dtos/product_test_spec.dto";
import { ProductTestSpecEntity } from "../../../domains/entities/product_test_spec.entity";

interface PaginateProductTestSpecDeps {
    productTestSpecRepository: IProductTestSpecRepository
}

interface PaginateProductTestSpecProps {
    query: TPaginateQuery<ProductTestSpecEntity>
    context: UsecaseContext
}

export const PaginateProductTestSpec: TUsecase<PaginateProductTestSpecDeps, PaginateProductTestSpecProps, TPaginateResult<ProductTestSpecResponseDto>> = ({ productTestSpecRepository }) => async ({ query, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const result = await productTestSpecRepository.paginate({ query })

    return {
        ...result,
        data: result.data.map(spec => ProductTestSpecResponseDto.parse(spec))
    }
}