import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

export const testIndicators = pgTable('test_indicators', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    indicatorName: varchar('indicator_name').notNull(),
    category: varchar('category').notNull(),
    unit: varchar('unit'),
    testMethod: varchar('test_method'),
    referenceStandard: varchar('reference_standard'),
    frequency: varchar('frequency'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})