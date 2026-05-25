import Elysia from "elysia";
import pgClient from "../../src/common/persistents/pgClient";

// Repositories
import { ProductPgRepository } from "./persistents/pg/repositories/product.pg.repository";
import { LotPgRepository } from "./persistents/pg/repositories/lot.pg.repository";
import { TestIndicatorPgRepository } from "./persistents/pg/repositories/test_indicator.pg.repository";
import { ProductTestSpecPgRepository } from "./persistents/pg/repositories/product_test_spec.pg.repository";
import { CertificatePgRepository } from "./persistents/pg/repositories/certificate.pg.repository";
import { TestResultPgRepository } from "./persistents/pg/repositories/test_result.pg.repository";

// Usecases - Product
import { CreateProduct } from "./applications/usecases/product/createProduct";
import { UpdateProduct } from "./applications/usecases/product/updateProduct";
import { DeleteProduct } from "./applications/usecases/product/deleteProduct";
import { GetProduct } from "./applications/usecases/product/getProduct";
import { PaginateProduct } from "./applications/usecases/product/paginateProduct";

// Usecases - Lot
import { CreateLot } from "./applications/usecases/lot/createLot";
import { UpdateLot } from "./applications/usecases/lot/updateLot";
import { DeleteLot } from "./applications/usecases/lot/deleteLot";
import { GetLot } from "./applications/usecases/lot/getLot";
import { PaginateLot } from "./applications/usecases/lot/paginateLot";

// Usecases - TestIndicator
import { CreateTestIndicator } from "./applications/usecases/test_indicator/createTestIndicator";
import { UpdateTestIndicator } from "./applications/usecases/test_indicator/updateTestIndicator";
import { DeleteTestIndicator } from "./applications/usecases/test_indicator/deleteTestIndicator";
import { GetTestIndicator } from "./applications/usecases/test_indicator/getTestIndicator";
import { PaginateTestIndicator } from "./applications/usecases/test_indicator/paginateTestIndicator";

// Usecases - ProductTestSpec
import { CreateProductTestSpec } from "./applications/usecases/product_test_spec/createProductTestSpec";
import { UpdateProductTestSpec } from "./applications/usecases/product_test_spec/updateProductTestSpec";
import { DeleteProductTestSpec } from "./applications/usecases/product_test_spec/deleteProductTestSpec";
import { GetProductTestSpec } from "./applications/usecases/product_test_spec/getProductTestSpec";
import { PaginateProductTestSpec } from "./applications/usecases/product_test_spec/paginateProductTestSpec";

// Usecases - Certificate
import { CreateCertificate } from "./applications/usecases/certificate/createCertificate";
import { UpdateCertificate } from "./applications/usecases/certificate/updateCertificate";
import { DeleteCertificate } from "./applications/usecases/certificate/deleteCertificate";
import { GetCertificate } from "./applications/usecases/certificate/getCertificate";
import { PaginateCertificate } from "./applications/usecases/certificate/paginateCertificate";
import { ApproveCertificate } from "./applications/usecases/certificate/approveCertificate";

// Usecases - TestResult
import { CreateTestResult } from "./applications/usecases/test_result/createTestResult";
import { UpdateTestResult } from "./applications/usecases/test_result/updateTestResult";
import { DeleteTestResult } from "./applications/usecases/test_result/deleteTestResult";
import { GetTestResult } from "./applications/usecases/test_result/getTestResult";
import { PaginateTestResult } from "./applications/usecases/test_result/paginateTestResult";

const productRepository = new ProductPgRepository(pgClient);
const lotRepository = new LotPgRepository(pgClient);
const testIndicatorRepository = new TestIndicatorPgRepository(pgClient);
const productTestSpecRepository = new ProductTestSpecPgRepository(pgClient);
const certificateRepository = new CertificatePgRepository(pgClient);
const testResultRepository = new TestResultPgRepository(pgClient);

export const CertificateIoC = new Elysia()
    .decorate("productRepository", productRepository)
    .decorate("lotRepository", lotRepository)
    .decorate("testIndicatorRepository", testIndicatorRepository)
    .decorate("productTestSpecRepository", productTestSpecRepository)
    .decorate("certificateRepository", certificateRepository)
    .decorate("testResultRepository", testResultRepository)
    .decorate({
        // Product
        createProduct: CreateProduct({ productRepository }),
        updateProduct: UpdateProduct({ productRepository }),
        deleteProduct: DeleteProduct({ productRepository }),
        getProduct: GetProduct({ productRepository }),
        paginateProduct: PaginateProduct({ productRepository }),

        // Lot
        createLot: CreateLot({ lotRepository, productRepository }),
        updateLot: UpdateLot({ lotRepository }),
        deleteLot: DeleteLot({ lotRepository }),
        getLot: GetLot({ lotRepository }),
        paginateLot: PaginateLot({ lotRepository }),

        // TestIndicator
        createTestIndicator: CreateTestIndicator({ testIndicatorRepository }),
        updateTestIndicator: UpdateTestIndicator({ testIndicatorRepository }),
        deleteTestIndicator: DeleteTestIndicator({ testIndicatorRepository }),
        getTestIndicator: GetTestIndicator({ testIndicatorRepository }),
        paginateTestIndicator: PaginateTestIndicator({ testIndicatorRepository }),

        // ProductTestSpec
        createProductTestSpec: CreateProductTestSpec({ productTestSpecRepository, productRepository, testIndicatorRepository }),
        updateProductTestSpec: UpdateProductTestSpec({ productTestSpecRepository }),
        deleteProductTestSpec: DeleteProductTestSpec({ productTestSpecRepository }),
        getProductTestSpec: GetProductTestSpec({ productTestSpecRepository }),
        paginateProductTestSpec: PaginateProductTestSpec({ productTestSpecRepository }),

        // Certificate
        createCertificate: CreateCertificate({ certificateRepository, lotRepository }),
        updateCertificate: UpdateCertificate({ certificateRepository }),
        deleteCertificate: DeleteCertificate({ certificateRepository }),
        getCertificate: GetCertificate({ certificateRepository }),
        paginateCertificate: PaginateCertificate({ certificateRepository }),
        approveCertificate: ApproveCertificate({ certificateRepository }),

        // TestResult
        createTestResult: CreateTestResult({ testResultRepository, certificateRepository, testIndicatorRepository }),
        updateTestResult: UpdateTestResult({ testResultRepository }),
        deleteTestResult: DeleteTestResult({ testResultRepository }),
        getTestResult: GetTestResult({ testResultRepository }),
        paginateTestResult: PaginateTestResult({ testResultRepository }),
    });