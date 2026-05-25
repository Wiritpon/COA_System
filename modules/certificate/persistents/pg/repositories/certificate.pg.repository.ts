import { eq, isNull, and } from "drizzle-orm";
import { PgDatabase } from "drizzle-orm/pg-core";
import { GenericPgTransactionalRepository } from "../../../../../src/common/repositories/generic.pg.repository";
import { CertificateEntity } from "../../../domains/entities/certificate.entity";
import { ICertificateRepository } from "../../../domains/repositories/certificate.repository";
import { certificates } from "../schema/certificate.pg.schema";
import { rowToEntity } from "../../../../../src/common/repositories/mapper";
import { AnyPgTransaction } from "../../../../../src/common/persistents/types";

export class CertificatePgRepository extends GenericPgTransactionalRepository<CertificateEntity, typeof certificates> implements ICertificateRepository {

    constructor(db: PgDatabase<any, any, any>) {
        super(db, "Certificate", certificates, "id", "deletedAt");
    }

    async findByLotId(props: { lotId: number, transaction?: AnyPgTransaction }): Promise<CertificateEntity[]> {
        const { lotId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(certificates).where(
            and(
                eq(certificates.lotId, lotId),
                isNull(certificates.deletedAt)
            )
        );
        return result.map(rowToEntity<CertificateEntity>);
    }

    async findByEmployeeId(props: { employeeId: number, transaction?: AnyPgTransaction }): Promise<CertificateEntity[]> {
        const { employeeId, transaction } = props;
        const client = transaction || this.db;
        const result = await client.select().from(certificates).where(
            and(
                eq(certificates.employeeId, employeeId),
                isNull(certificates.deletedAt)
            )
        );
        return result.map(rowToEntity<CertificateEntity>);
    }

    async approve(props: { id: number, employeeId: number, approvedBy?: string, approvedPosition?: string, transaction?: AnyPgTransaction }): Promise<CertificateEntity> {
        const { id, employeeId, approvedBy, approvedPosition, transaction } = props;
        const client = transaction || this.db;
        const [result] = await client.update(certificates)
            .set({
                approvedAt: new Date(),
                employeeId: employeeId,
                approvedBy: approvedBy ?? null,
                approvedPosition: approvedPosition ?? null,
                updatedAt: new Date(),
            })
            .where(eq(certificates.id, id))
            .returning();
        return rowToEntity<CertificateEntity>(result);
    }
}