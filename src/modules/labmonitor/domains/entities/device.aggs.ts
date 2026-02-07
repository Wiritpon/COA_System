import { DeviceEntity } from "./device.entity";
import { DeviceEnvEntity } from "./device_env.entity";
import { DeviceSensorEntity } from "./device_sensor.entity";

export type DeviceWithSensorAndEnv = DeviceEntity & {
    sensors: DeviceSensorEntity[];
    envs: DeviceEnvEntity[];
}