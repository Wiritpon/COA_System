import { BaseEntity } from "../../../../src/common/domains/baseEntity";

export type CertificateEntity = {
    lotId: number;
    employeeId: number;
    labNo: string;
    isCoa: boolean;
    isProductSpec: boolean;
    isRawmatSpec: boolean;
    issueDate: Date;
    recommendedStorage: string | null;
    remark: string | null;
    certificateInfo: string | null;
    approvedAt: Date | null;
    approvedBy: string | null;
    approvedPosition: string | null;
} & BaseEntity

export type CertificateCreateEntity = Omit<CertificateEntity, keyof BaseEntity>

export type CertificateUpdateEntity = Partial<Omit<CertificateEntity, keyof BaseEntity>>