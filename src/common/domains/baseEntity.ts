export type TimestampEntity = {
    createdAt: Date;
    updatedAt: Date;
}

export type SoftDeleteEntity = {
    deletedAt: Date | null;
}

export type IdentityEntity = {
    id: number;
}

export type PublicIdentityEntity = {
    publicId: string;
}

export type BaseEntity = TimestampEntity & SoftDeleteEntity & IdentityEntity;
