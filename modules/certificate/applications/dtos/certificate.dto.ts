import z, { ZodType } from "zod"
import { CertificateCreateEntity, CertificateEntity, CertificateUpdateEntity } from "../../domains/entities/certificate.entity"

export const CertificateCreateDto = z.object({
    lotId: z.number(),
    employeeId: z.number(),
    labNo: z.string().min(1, "Lab number is required"),
    isCoa: z.boolean().default(false),
    isProductSpec: z.boolean().default(false),
    isRawmatSpec: z.boolean().default(false),
    issueDate: z.coerce.date(),
    recommendedStorage: z.string().nullable().default(null),
    remark: z.string().nullable().default(null),
    certificateInfo: z.string().nullable().default(null),
    approvedAt: z.coerce.date().nullable().default(null),
    approvedBy: z.string().nullable().default(null),
    approvedPosition: z.string().nullable().default(null),
}) satisfies ZodType<CertificateCreateEntity>

export const CertificateUpdateDto = z.object({
    lotId: z.number().optional(),
    employeeId: z.number().optional(),
    labNo: z.string().min(1, "Lab number is required").optional(),
    isCoa: z.boolean().optional(),
    isProductSpec: z.boolean().optional(),
    isRawmatSpec: z.boolean().optional(),
    issueDate: z.coerce.date().optional(),
    recommendedStorage: z.string().nullable().optional(),
    remark: z.string().nullable().optional(),
    certificateInfo: z.string().nullable().optional(),
    approvedAt: z.coerce.date().nullable().optional(),
    approvedBy: z.string().nullable().optional(),
    approvedPosition: z.string().nullable().optional(),
}) satisfies ZodType<CertificateUpdateEntity>

export type CertificateCreateDto = z.infer<typeof CertificateCreateDto>
export type CertificateUpdateDto = z.infer<typeof CertificateUpdateDto>

export const CertificateResponseDto = z.object({
    id: z.number(),
    lotId: z.number(),
    employeeId: z.number(),
    labNo: z.string(),
    isCoa: z.boolean(),
    isProductSpec: z.boolean(),
    isRawmatSpec: z.boolean(),
    issueDate: z.date(),
    recommendedStorage: z.string().nullable(),
    remark: z.string().nullable(),
    certificateInfo: z.string().nullable(),
    approvedAt: z.date().nullable(),
    approvedBy: z.string().nullable(),
    approvedPosition: z.string().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
    createdBy: z.number().nullable(),
    updatedBy: z.number().nullable(),
    creatorName: z.string().nullish(),
    updaterName: z.string().nullish(),
} satisfies Partial<Record<keyof CertificateEntity, unknown>>)

export type CertificateResponseDto = z.infer<typeof CertificateResponseDto>