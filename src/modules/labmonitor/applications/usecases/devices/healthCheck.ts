import { IDeviceRepository } from "../../../domains/repositories/device.repository"
import { IDeviceSensorRepository } from "../../../domains/repositories/device_sensor.repository"
import { DEVICE_DANGER_STATUS } from "../../../domains/valueObject"

interface HealthCheckDeps {
    deviceRepository: IDeviceRepository
    deviceSensorRepository: IDeviceSensorRepository
}

interface HealthCheckProps {
    minutes: number
}

interface HealthCheckResult {
    connectionChecked: number;
    devicesChecked: number;
    devicesUpdated: number;
}

/**
 * Health Check Use Case
 * 1. Check device connection status (last_seen)
 * 2. Check device danger status based on sensors
 */
export const HealthCheck = ({ deviceRepository, deviceSensorRepository }: HealthCheckDeps) => {
    return async ({ minutes }: HealthCheckProps): Promise<HealthCheckResult> => {

        // 1. Check connection status (existing logic)
        const connectionResult = await deviceRepository.healthCheck({ minutes });

        // 2. Check all devices' sensor statuses
        const devices = await deviceRepository.findAll({});
        let devicesUpdated = 0;

        for (const device of devices) {
            // Skip deleted devices
            if (device.deletedAt) continue;

            // Get all sensors for this device
            const sensors = await deviceSensorRepository.findAll({ parentId: device.id });

            // Count warning/danger sensors
            const hasWarningSensor = sensors.some(s =>
                s.danger_status === DEVICE_DANGER_STATUS.WARNING ||
                s.danger_status === DEVICE_DANGER_STATUS.DANGER
            );

            // Determine device danger status
            const newDangerStatus = hasWarningSensor
                ? DEVICE_DANGER_STATUS.WARNING
                : DEVICE_DANGER_STATUS.NORMAL;

            // Update if status changed
            if (device.danger_status !== newDangerStatus) {
                await deviceRepository.update({
                    id: device.id,
                    entity: {
                        danger_status: newDangerStatus
                    }
                });
                devicesUpdated++;
            }
        }

        return {
            connectionChecked: typeof connectionResult === 'number' ? connectionResult : 0,
            devicesChecked: devices.length,
            devicesUpdated
        };
    }
}