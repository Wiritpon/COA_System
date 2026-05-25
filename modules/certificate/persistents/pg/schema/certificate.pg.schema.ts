import { boolean, integer, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { lots } from "./lot.pg.schema";

export const certificates = pgTable('certificates', {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    lotId: integer('lot_id').notNull().references(() => lots.id),
    employeeId: integer('employee_id').notNull(),
    labNo: varchar('lab_no').notNull(),
    isCoa: boolean('is_coa').notNull().default(false),
    isProductSpec: boolean('is_product_spec').notNull().default(false),
    isRawmatSpec: boolean('is_rawmat_spec').notNull().default(false),
    issueDate: timestamp('issue_date').notNull().defaultNow(),
    recommendedStorage: text('recommended_storage'),
    remark: text('remark'),
    certificateInfo: text('certificate_info'),
    approvedAt: timestamp('approved_at'),
    approvedBy: varchar('approved_by'),
    approvedPosition: varchar('approved_position'),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    deletedAt: timestamp("deleted_at"),
    createdBy: integer("created_by"),
    updatedBy: integer("updated_by"),
})