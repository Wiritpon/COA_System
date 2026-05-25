import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductTestSpecRepository } from "../../../domains/repositories/product_test_spec.repository";
import { ProductTestSpecUpdateDto, ProductTestSpecResponseDto } from "../../dtos/product_test_spec.dto";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface UpdateProductTestSpecDeps {
    productTestSpecRepository: IProductTestSpecRepository
}

interface UpdateProductTestSpecProps {
    id: number
    dto: ProductTestSpecUpdateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const UpdateProductTestSpec: TUsecase<UpdateProductTestSpecDeps, UpdateProductTestSpecProps, ProductTestSpecResponseDto> = ({ productTestSpecRepository }) => async ({ id, dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await productTestSpecRepository.transaction(async (transaction) => {
        const existing = await productTestSpecRepository.findById({ id, transaction })
        if (!existing) {
            throw new Error("Product test specification not found")
        }

        const spec = await productTestSpecRepository.update({ id, entity: dto, transaction, userId: context.user?.id })
        return ProductTestSpecResponseDto.parse(spec)
    })
}