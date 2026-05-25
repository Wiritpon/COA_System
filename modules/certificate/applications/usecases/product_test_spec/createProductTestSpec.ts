import { TUsecase } from "../../../../../src/common/types";
import { UsecaseContext, createGuard } from "../../../../../src/common/utils/guard";
import { IProductTestSpecRepository } from "../../../domains/repositories/product_test_spec.repository";
import { IProductRepository } from "../../../domains/repositories/product.repository";
import { ITestIndicatorRepository } from "../../../domains/repositories/test_indicator.repository";
import { ProductTestSpecCreateDto, ProductTestSpecResponseDto } from "../../dtos/product_test_spec.dto";
import { BusinessValidationError } from "../../../../../src/common/errors";
import { AnyTransaction } from "../../../../../src/common/persistents/types";

interface CreateProductTestSpecDeps {
    productTestSpecRepository: IProductTestSpecRepository
    productRepository: IProductRepository
    testIndicatorRepository: ITestIndicatorRepository
}

interface CreateProductTestSpecProps {
    dto: ProductTestSpecCreateDto
    transaction?: AnyTransaction
    context: UsecaseContext
}

export const CreateProductTestSpec: TUsecase<CreateProductTestSpecDeps, CreateProductTestSpecProps, ProductTestSpecResponseDto> = ({ productTestSpecRepository, productRepository, testIndicatorRepository }) => async ({ dto, context }) => {

    const guard = createGuard(context)
    guard.ensure("anyone")

    return await productTestSpecRepository.transaction(async (transaction) => {
        const [product, indicator] = await Promise.all([
            productRepository.findById({ id: dto.productId, transaction }),
            testIndicatorRepository.findById({ id: dto.indicatorId, transaction })
        ])

        if (!product) {
            throw new BusinessValidationError([{ path: ["productId"], message: "Product not found", code: "custom" }])
        }
        if (!indicator) {
            throw new BusinessValidationError([{ path: ["indicatorId"], message: "Test indicator not found", code: "custom" }])
        }

        const existing = await productTestSpecRepository.findByProductAndIndicator({ productId: dto.productId, indicatorId: dto.indicatorId, transaction })
        if (existing) {
            throw new BusinessValidationError([{ path: ["indicatorId"], message: "Specification already exists for this product and indicator", code: "custom" }])
        }

        const spec = await productTestSpecRepository.create({ entity: dto, transaction, userId: context.user?.id })
        return ProductTestSpecResponseDto.parse(spec)
    })
}