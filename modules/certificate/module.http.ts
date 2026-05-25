import { Elysia } from "elysia";
import { join } from "path";
import { CertificateIoC } from "./ioc";
import { AuthMiddleware } from "../../src/modules/core/applications/http/middlewares/auth.middleware";
import { PaginateQueryDto, TPaginateQuery } from "../../src/common/types";
import { ProductCreateDto, ProductUpdateDto } from "./applications/dtos/product.dto";
import { LotCreateDto, LotUpdateDto } from "./applications/dtos/lot.dto";
import { TestIndicatorCreateDto, TestIndicatorUpdateDto } from "./applications/dtos/test_indicator.dto";
import { ProductTestSpecCreateDto, ProductTestSpecUpdateDto } from "./applications/dtos/product_test_spec.dto";
import { CertificateCreateDto, CertificateUpdateDto } from "./applications/dtos/certificate.dto";
import { TestResultCreateDto, TestResultUpdateDto } from "./applications/dtos/test_result.dto";
import { ProductEntity } from "./domains/entities/product.entity";
import { LotEntity } from "./domains/entities/lot.entity";
import { TestIndicatorEntity } from "./domains/entities/test_indicator.entity";
import { ProductTestSpecEntity } from "./domains/entities/product_test_spec.entity";
import { CertificateEntity } from "./domains/entities/certificate.entity";
import { TestResultEntity } from "./domains/entities/test_result.entity";

export const CertificateModule = new Elysia({ prefix: "/certificate", detail: { tags: ["certificate"] } })
    .use(CertificateIoC)
    .use(AuthMiddleware)

    // ─── Products ───────────────────────────────────────────
    .group("/products", (app) => app
        .post("/filter", async ({ body, paginateProduct, user, permissions }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<ProductEntity>
            return await paginateProduct({ query, context: { user, permissions: permissions as any || [] } })
        }, { body: PaginateQueryDto, permission: ["anyone"] })
        .get("/:id", async ({ params, getProduct, user, permissions }) => {
            return await getProduct({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("/upload-image", async ({ body }: { body: any }) => {
            const file = body.file as File
            if (!file) return { error: "No file provided" }

            const ext = file.name.split('.').pop()
            const filename = `product_${Date.now()}.${ext}`
            const uploadDir = join(import.meta.dir, "../../src/public/uploads")

            const { mkdirSync, existsSync, writeFileSync } = await import("fs")
            if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true })

            const buffer = await file.arrayBuffer()
            writeFileSync(join(uploadDir, filename), Buffer.from(buffer))

            return { url: `/api/uploads/${filename}` }
        }, { permission: ["anyone"] })
        .get("/image-base64", async ({ query }: { query: any }) => {
            const filename = query.file as string
            if (!filename) return { error: "No file specified" }

            const { readFileSync, existsSync } = await import("fs")
            const filePath = join(import.meta.dir, "../../src/public/uploads", filename)

            if (!existsSync(filePath)) return { error: "File not found" }

            const buffer = readFileSync(filePath)
            const ext = filename.split('.').pop()?.toLowerCase()
            const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg'
            const base64 = `data:${mimeType};base64,${buffer.toString('base64')}`

            return { base64 }
        }, { permission: ["anyone"] })
        .post("", async ({ body, createProduct, user, permissions }) => {
            return await createProduct({ dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: ProductCreateDto, permission: ["anyone"] })
        .put("/:id", async ({ params, body, updateProduct, user, permissions }) => {
            return await updateProduct({ id: Number(params.id), dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: ProductUpdateDto, permission: ["anyone"] })
        .delete("/:id", async ({ params, deleteProduct, user, permissions }) => {
            return await deleteProduct({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
    )

    // ─── Lots ────────────────────────────────────────────────
    .group("/lots", (app) => app
        .post("/filter", async ({ body, paginateLot, user, permissions }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<LotEntity>
            return await paginateLot({ query, context: { user, permissions: permissions as any || [] } })
        }, { body: PaginateQueryDto, permission: ["anyone"] })
        .get("/:id", async ({ params, getLot, user, permissions }) => {
            return await getLot({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("", async ({ body, createLot, user, permissions }) => {
            return await createLot({ dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: LotCreateDto, permission: ["anyone"] })
        .put("/:id", async ({ params, body, updateLot, user, permissions }) => {
            return await updateLot({ id: Number(params.id), dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: LotUpdateDto, permission: ["anyone"] })
        .delete("/:id", async ({ params, deleteLot, user, permissions }) => {
            return await deleteLot({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
    )

    // ─── Test Indicators ─────────────────────────────────────
    .group("/test-indicators", (app) => app
        .post("/filter", async ({ body, paginateTestIndicator, user, permissions }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<TestIndicatorEntity>
            return await paginateTestIndicator({ query, context: { user, permissions: permissions as any || [] } })
        }, { body: PaginateQueryDto, permission: ["anyone"] })
        .get("/:id", async ({ params, getTestIndicator, user, permissions }) => {
            return await getTestIndicator({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("", async ({ body, createTestIndicator, user, permissions }) => {
            return await createTestIndicator({ dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: TestIndicatorCreateDto, permission: ["anyone"] })
        .put("/:id", async ({ params, body, updateTestIndicator, user, permissions }) => {
            return await updateTestIndicator({ id: Number(params.id), dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: TestIndicatorUpdateDto, permission: ["anyone"] })
        .delete("/:id", async ({ params, deleteTestIndicator, user, permissions }) => {
            return await deleteTestIndicator({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
    )

    // ─── Product Test Specs ──────────────────────────────────
    .group("/product-test-specs", (app) => app
        .post("/filter", async ({ body, paginateProductTestSpec, user, permissions }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<ProductTestSpecEntity>
            return await paginateProductTestSpec({ query, context: { user, permissions: permissions as any || [] } })
        }, { body: PaginateQueryDto, permission: ["anyone"] })
        .get("/:id", async ({ params, getProductTestSpec, user, permissions }) => {
            return await getProductTestSpec({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("", async ({ body, createProductTestSpec, user, permissions }) => {
            return await createProductTestSpec({ dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: ProductTestSpecCreateDto, permission: ["anyone"] })
        .put("/:id", async ({ params, body, updateProductTestSpec, user, permissions }) => {
            return await updateProductTestSpec({ id: Number(params.id), dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: ProductTestSpecUpdateDto, permission: ["anyone"] })
        .delete("/:id", async ({ params, deleteProductTestSpec, user, permissions }) => {
            return await deleteProductTestSpec({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
    )

    // ─── Certificates ────────────────────────────────────────
    .group("/certificates", (app) => app
        .post("/filter", async ({ body, paginateCertificate, user, permissions }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<CertificateEntity>
            return await paginateCertificate({ query, context: { user, permissions: permissions as any || [] } })
        }, { body: PaginateQueryDto, permission: ["anyone"] })
        .get("/:id", async ({ params, getCertificate, user, permissions }) => {
            return await getCertificate({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("", async ({ body, createCertificate, user, permissions }) => {
            return await createCertificate({ dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: CertificateCreateDto, permission: ["anyone"] })
        .put("/:id", async ({ params, body, updateCertificate, user, permissions }) => {
            return await updateCertificate({ id: Number(params.id), dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: CertificateUpdateDto, permission: ["anyone"] })
        .delete("/:id", async ({ params, deleteCertificate, user, permissions }) => {
            return await deleteCertificate({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("/:id/approve", async ({ params, approveCertificate, user, permissions }) => {
            return await approveCertificate({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
    )

    // ─── Test Results ─────────────────────────────────────────
    .group("/test-results", (app) => app
        .post("/filter", async ({ body, paginateTestResult, user, permissions }) => {
            const query = PaginateQueryDto.parse(body) as TPaginateQuery<TestResultEntity>
            return await paginateTestResult({ query, context: { user, permissions: permissions as any || [] } })
        }, { body: PaginateQueryDto, permission: ["anyone"] })
        .get("/:id", async ({ params, getTestResult, user, permissions }) => {
            return await getTestResult({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
        .post("", async ({ body, createTestResult, user, permissions }) => {
            return await createTestResult({ dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: TestResultCreateDto, permission: ["anyone"] })
        .put("/:id", async ({ params, body, updateTestResult, user, permissions }) => {
            return await updateTestResult({ id: Number(params.id), dto: body, context: { user, permissions: permissions as any || [] } })
        }, { body: TestResultUpdateDto, permission: ["anyone"] })
        .delete("/:id", async ({ params, deleteTestResult, user, permissions }) => {
            return await deleteTestResult({ id: Number(params.id), context: { user, permissions: permissions as any || [] } })
        }, { permission: ["anyone"] })
    )