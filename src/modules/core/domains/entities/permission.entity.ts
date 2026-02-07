import { JustEntity, TimestampEntity } from "../../../../common/domains/baseEntity";

export type PermissionEntity = JustEntity & {
    name: string;
    description?: string;
} & TimestampEntity


//PermissionCreateEntity is Permission Entity without BaseEntity
export type PermissionCreateEntity = Omit<PermissionEntity, keyof TimestampEntity>
export type PermissionUpdateEntity = Partial<Omit<PermissionEntity, keyof TimestampEntity>>