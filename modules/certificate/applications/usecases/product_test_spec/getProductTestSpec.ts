import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductTestSpecRepository } from "../../../domains/repositories/product_test_spec.repository";
import { ProductTestSpecResponseDto } from "../../dtos/product_test_spec.dto";

interface GetProductTestSpecDeps {
    productTestSpecRepository: IProductTestSpecRepository
}

interface GetProductTestSpecProps {
    id: number
    context: UsecaseContext
}

export const GetProductTestSpec: TUsecase<GetProductTestSpecDeps, GetProductTestSpecProps, ProductTestSpecResponseDto> = ({ productTestSpecRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    const spec = await productTestSpecRepository.findById({ id })
    if (!spec) {
        throw new Error("Product test specification not found")
    }

    return ProductTestSpecResponseDto.parse(spec)
}