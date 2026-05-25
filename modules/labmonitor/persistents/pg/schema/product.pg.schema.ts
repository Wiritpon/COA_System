import { integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const products = pgTable('products', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    productName: varchar('product_name').notNull(),
    productImage: varchar('product_image'),
    plantName: varchar('plant_name'),
    partUsed: varchar('part_used'),
    shelfLife: varchar('shelf_life'),
    description: text('description'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})