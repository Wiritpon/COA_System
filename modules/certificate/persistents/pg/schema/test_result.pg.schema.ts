import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { certificates } from "./certificate.pg.schema";
import { testIndicators } from "./test_indicator.pg.schema";
import { lots } from "./lot.pg.schema";

export const testResults = pgTable('test_results', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    certificateId: integer('certificate_id').references(() => certificates.id),
    lotId: integer('lot_id').references(() => lots.id),
    indicatorId: integer('indicator_id').references(() => testIndicators.id),
    indicatorName: varchar('indicator_name').notNull(),
    resultValue: varchar('result_value').notNull(),
    specificationValue: varchar('specification_value'),
    method: varchar('method'),
    frequency: varchar('frequency'),
    testedDate: timestamp('tested_date'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})