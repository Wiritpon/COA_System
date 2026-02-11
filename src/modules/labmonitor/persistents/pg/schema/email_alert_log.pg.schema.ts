import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { devices } from "./device.pg.schema";

export const emailAlertLogsTable = pgTable("email_alert_logs", {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    device_id: integer("device_id").notNull().references(() => devices.id),
    device_name: varchar("device_name", { length: 255 }).notNull(),
    alert_type: varchar("alert_type", { length: 50 }).notNull(), // 'device_warning', 'sensor_warning'
    last_sent_at: timestamp("last_sent_at").notNull().defaultNow(),
    sent_count: integer("sent_count").notNull().default(1),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
