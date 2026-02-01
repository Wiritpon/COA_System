import { ColumnBuilderBaseConfig, ColumnDataType } from "drizzle-orm";
import { int, SQLiteColumnBuilderBase, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { RoleEntity } from "../../../domains/entities/role.entity";


export const rolesTable = sqliteTable("roles", {
    id: int("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    description: text("description").notNull().unique(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    deletedAt: text("deleted_at"),
} as Record<keyof RoleEntity, SQLiteColumnBuilderBase<ColumnBuilderBaseConfig<ColumnDataType, string>, object>>);

