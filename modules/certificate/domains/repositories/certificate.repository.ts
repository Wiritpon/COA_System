import { ITransactionalRepository } from "../../../../src/common/repositories/repository.interface";
import { CertificateEntity } from "../entities/certificate.entity";

export interface ICertificateRepository extends ITransactionalRepository<CertificateEntity> {
    findByLotId(props: { lotId: number, transaction?: any }): Promise<CertificateEntity[]>;
    findByEmployeeId(props: { employeeId: number, transaction?: any }): Promise<CertificateEntity[]>;
    approve(props: { id: number, employeeId: number, approvedBy?: string, approvedPosition?: string, transaction?: any }): Promise<CertificateEntity>;
}