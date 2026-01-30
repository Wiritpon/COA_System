import { int, SQLiteColumnBuilderBase, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { BaseUser } from "../../domain/entities";

export const userDrizzleColumns: Record<keyof BaseUser, SQLiteColumnBuilderBase<any>> = {
    id: int().primaryKey({ autoIncrement: true }),
    username: text().notNull(),
    email: text().notNull().unique(),
    password: text().notNull(),
    publicId: text().notNull().$defaultFn(() => crypto.randomUUID()),
    createdAt: text().notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text().notNull().$defaultFn(() => new Date().toISOString()),
    deletedAt: text(),
    createdBy: int(),
    updatedBy: int(),
    deletedBy: int(),
    createdByPublicId: text(),
    updatedByPublicId: text(),
    deletedByPublicId: text(),
}

export const usersTable = sqliteTable("users_table", userDrizzleColumns)

