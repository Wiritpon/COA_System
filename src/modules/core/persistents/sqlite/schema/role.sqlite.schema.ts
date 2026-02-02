import { isNull } from "drizzle-orm";
import { int, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { RoleEntity } from "../../../domains/entities/role.entity";


export const rolesTable = sqliteTable("roles", {
    id: int("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    description: text("description").notNull().unique(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    deletedAt: text("deleted_at"),
}, (table) => [
    uniqueIndex("roles_name_idx").on(table.name).where(isNull(table.deletedAt)),
]) satisfies Record<keyof RoleEntity, any>;

