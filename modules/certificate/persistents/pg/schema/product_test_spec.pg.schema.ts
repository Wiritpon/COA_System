import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { products } from "./product.pg.schema";
import { testIndicators } from "./test_indicator.pg.schema";

export const productTestSpecs = pgTable('product_test_specs', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    productId: integer('product_id').notNull().references(() => products.id),
    indicatorId: integer('indicator_id').notNull().references(() => testIndicators.id),
    specificationValue: varchar('specification_value').notNull(),
    method: varchar('method'),
    frequency: varchar('frequency'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})