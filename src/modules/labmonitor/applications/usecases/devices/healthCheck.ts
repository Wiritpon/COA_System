import { IDeviceRepository } from "../../../domains/repositories/device.repository"
import { IDeviceSensorRepository } from "../../../domains/repositories/device_sensor.repository"
import { IEmailAlertSettingRepository } from "../../../domains/repositories/email_alert_setting.repository"
import { DEVICE_DANGER_STATUS } from "../../../domains/valueObject"
import { SendDeviceSummaryAlertEmail } from "../emailAlerts/sendDeviceSummaryAlertEmail"
import { CheckEmailRateLimit } from "../emailAlerts/emailRateLimit"
import { IConfigRepository } from "../../../../config/domains/repositories/config.repository"
import { IEmailRateLimitRepository } from "../../../domains/repositories/email_rate_limit.repository"

interface HealthCheckDeps {
    deviceRepository: IDeviceRepository
    deviceSensorRepository: IDeviceSensorRepository
    emailAlertSettingRepository: IEmailAlertSettingRepository
    configRepository: IConfigRepository
    emailRateLimitRepository: IEmailRateLimitRepository
}

interface HealthCheckProps {
    minutes: number
}

interface HealthCheckResult {
    connectionChecked: number;
    devicesChecked: number;
    devicesUpdated: number;
    emailsSent: number;
    emailsSkipped: number;
}

/**
 * Health Check Use Case
 * 1. Check device connection status (last_seen)
 * 2. Check device danger status based on sensors
 * 3. Send summary email alert if any device has WARNING status (with rate limiting)
 */
export const HealthCheck = ({
    deviceRepository,
    deviceSensorRepository,
    emailAlertSettingRepository,
    configRepository,
    emailRateLimitRepository
}: HealthCheckDeps) => {
    return async ({ minutes }: HealthCheckProps): Promise<HealthCheckResult> => {

        // 1. Check connection status (existing logic)
        const connectionResult = await deviceRepository.healthCheck({ minutes });

        // 2. Check all devices' sensor statuses
        const devices = await deviceRepository.findAll({});
        let devicesUpdated = 0;
        let emailsSent = 0;
        let emailsSkipped = 0;

        // Collect all warning devices
        const warningDevices: Array<{
            device: any;
            warningSensors: any[];
        }> = [];

        for (const device of devices) {
            // Skip deleted devices
            if (device.deletedAt) continue;

            // Get all sensors for this device
            const sensors = await deviceSensorRepository.findAll({ parentId: device.id });

            // Get warning/danger sensors
            const warningSensors = sensors.filter(s =>
                s.danger_status === DEVICE_DANGER_STATUS.WARNING ||
                s.danger_status === DEVICE_DANGER_STATUS.DANGER
            );

            // Determine device danger status
            const newDangerStatus = warningSensors.length > 0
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
                console.log(`🔄 Device "${device.name}" status changed: ${device.danger_status} → ${newDangerStatus}`);
            }

            // Collect warning devices
            if (newDangerStatus === DEVICE_DANGER_STATUS.WARNING && warningSensors.length > 0) {
                warningDevices.push({
                    device,
                    warningSensors
                });
            } else if (newDangerStatus === DEVICE_DANGER_STATUS.NORMAL) {
                console.log(`ℹ️  Device "${device.name}" is NORMAL (${sensors.length} sensors, 0 warnings)`);
            }
        }


        // 3. Send summary email if there are any warning devices
        if (warningDevices.length > 0) {
            // Build fingerprint of warning sensors to detect changes
            const warningFingerprint = warningDevices
                .map(wd => `${wd.device.id}:${wd.warningSensors.map(s => s.sensor_id).sort().join(',')}`)
                .sort()
                .join('|');

            // Use first device ID for rate limiting (or could use a global key)
            const rateLimitCheck = await CheckEmailRateLimit({ emailRateLimitRepository })({
                deviceId: 0, // Use 0 for system-wide summary
                currentStatus: DEVICE_DANGER_STATUS.WARNING,
                warningFingerprint
            });

            if (rateLimitCheck.shouldSend) {
                // Send summary email for all warning devices
                const emailResult = await SendDeviceSummaryAlertEmail({
                    emailAlertSettingRepository,
                    deviceRepository,
                    deviceSensorRepository,
                    configRepository
                })({
                    warningDevices
                });

                emailsSent += emailResult.emailsSent;

                console.log(`✅ Summary email alert sent for ${warningDevices.length} warning devices: ${rateLimitCheck.reason}`);
            } else {
                emailsSkipped++;
                console.log(`⏭️  Summary email alert skipped for ${warningDevices.length} warning devices: ${rateLimitCheck.reason}`);
            }
        } else {
            // Clear rate limit when no warnings
            await CheckEmailRateLimit({ emailRateLimitRepository })({
                deviceId: 0,
                currentStatus: DEVICE_DANGER_STATUS.NORMAL
            });
            console.log(`ℹ️  No warning devices - all systems normal`);
        }

        return {
            connectionChecked: typeof connectionResult === 'number' ? connectionResult : 0,
            devicesChecked: devices.length,
            devicesUpdated,
            emailsSent,
            emailsSkipped
        };
    }
}