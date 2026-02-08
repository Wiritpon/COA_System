import { AuditEntity, BaseEntity, JustEntity, TimestampEntity } from "../../../../common/domains/baseEntity";
import { DEVICE_DANGER_STATUS, DEVICE_SENSOR_DATA_TYPE, DEVICE_SENSOR_TYPE } from "../valueObject";

export type DeviceSensorEntity = JustEntity & {
    id: number;
    sensor_id: string;
    device_id: number;
    sensor_type: DEVICE_SENSOR_TYPE;
    sensor_data_type: DEVICE_SENSOR_DATA_TYPE;
    danger_status: DEVICE_DANGER_STATUS;
} & BaseEntity & TimestampEntity & AuditEntity