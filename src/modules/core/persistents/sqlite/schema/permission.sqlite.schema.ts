import { ColumnBuilderBaseConfig, ColumnDataType } from "drizzle-orm";
import { SQLiteColumnBuilderBase, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { PermissionEntity } from "../../../domains/entities/permission.entity";


export const permissionTable = sqliteTable("permissions", {
    name: text("name").primaryKey(),
    description: text("description"),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
}) satisfies Record<keyof PermissionEntity, any>;