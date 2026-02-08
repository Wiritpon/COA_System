import { AuditEntity, BaseEntity, JustEntity, TimestampEntity } from "../../../../common/domains/baseEntity";
import { DEVICE_SENSOR_DATA_TYPE, DEVICE_SENSOR_TYPE } from "../valueObject";

export type DeviceSensorDataEntity = JustEntity & {
    id: number;
    sensor_id: string;
    device_name: string;
    sensor_type: DEVICE_SENSOR_TYPE;
    sensor_data_type: DEVICE_SENSOR_DATA_TYPE;
    sensor_timestamp: Date;
    raw_value: string;
    process_value_number: number | null;
    process_value_text: string | null;
    raw_id: number;
} & BaseEntity & TimestampEntity & AuditEntity
