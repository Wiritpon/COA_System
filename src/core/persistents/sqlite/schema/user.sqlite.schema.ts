import { ColumnBuilderBaseConfig, ColumnDataType } from "drizzle-orm";
import { int, SQLiteColumnBuilderBase, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { UserEntity } from "../../../domains/entities/user.entity";


export const usersTable = sqliteTable("users", {
    id: int("id").primaryKey({ autoIncrement: true }),
    username: text("username").notNull(),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    deletedAt: text("deleted_at"),
} as Record<keyof UserEntity, SQLiteColumnBuilderBase<ColumnBuilderBaseConfig<ColumnDataType, string>, object>>);

