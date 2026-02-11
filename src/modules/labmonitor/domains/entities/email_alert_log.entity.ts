import { BaseEntity, TimestampEntity } from "../../../../common/domains/baseEntity";

export type EmailAlertLogEntity = {
    id: number;
    device_id: number;
    device_name: string;
    alert_type: string; // 'device_warning', 'sensor_warning'
    last_sent_at: Date;
    sent_count: number;
} & TimestampEntity;
