import { BaseEntity } from "../../entities";

export function rowToDto<T extends BaseEntity>(row: any,) {
    return {
        ...row,
        id: row.id,
        publicId: row.public_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        deletedAt: row.deleted_at,

    } as T
}