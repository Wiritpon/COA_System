import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductTestSpecRepository } from "../../../domains/repositories/product_test_spec.repository";
import { ProductTestSpecResponseDto } from "../../dtos/product_test_spec.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface DeleteProductTestSpecDeps {
    productTestSpecRepository: IProductTestSpecRepository
}

interface DeleteProductTestSpecProps {
    id: number
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const DeleteProductTestSpec: TUsecase<DeleteProductTestSpecDeps, DeleteProductTestSpecProps, ProductTestSpecResponseDto> = ({ productTestSpecRepository }) => async ({ id, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await productTestSpecRepository.transaction(async (transaction) => {
        const existing = await productTestSpecRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Product test specification not found")
        }

        const spec = await productTestSpecRepository.delete({ id, transaction })
        return ProductTestSpecResponseDto.parse(spec)
    })
}