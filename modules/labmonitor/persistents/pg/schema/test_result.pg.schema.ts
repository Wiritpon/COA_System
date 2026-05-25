import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { certificates } from "./certificate.pg.schema";
import { testIndicators } from "./test_indicator.pg.schema";

export const testResults = pgTable('test_results', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    certificateId: integer('certificate_id').notNull().references(() => certificates.id),
    indicatorId: integer('indicator_id').notNull().references(() => testIndicators.id),
    resultValue: varchar('result_value').notNull(),
    method: varchar('method'),
    frequency: varchar('frequency'),
    testedDate: timestamp('tested_date'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})