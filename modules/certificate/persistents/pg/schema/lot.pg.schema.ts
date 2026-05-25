import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { products } from "./product.pg.schema";

export const lots = pgTable('lots', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    productId: integer('product_id').notNull().references(() => products.id),
    lotNumber: varchar('lot_number').notNull(),
    manufacturingDate: timestamp('manufacturing_date').notNull(),
    expiryDate: timestamp('expiry_date').notNull(),
    cityOfOrigin: varchar('city_of_origin'),
    harvestingPeriod: varchar('harvesting_period'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})