#!/usr/bin/env bun
import { LabMonitorIoC } from "../../ioc";
import { ConfigIoC } from "../../../config/ioc";
import { HealthCheck } from "../usecases/devices/healthCheck";

/**
 * Manual Health Check CLI Script
 * 
 * Usage:
 *   bun run src/modules/labmonitor/applications/cli/healthCheck.cli.ts
 *   bun run src/modules/labmonitor/applications/cli/healthCheck.cli.ts --minutes 10
 */

console.log("╔═══════════════════════════════════════╗");
console.log("║   Lab Monitor Health Check CLI       ║");
console.log("╚═══════════════════════════════════════╝\n");

// Parse command line arguments
const args = process.argv.slice(2);
const minutesArg = args.find(arg => arg.startsWith('--minutes='));
const minutes = minutesArg ? parseInt(minutesArg.split('=')[1]) : 5;

console.log(`⚙️  Configuration:`);
console.log(`   - Check window: ${minutes} minutes`);
console.log(`   - Timestamp: ${new Date().toLocaleString('th-TH')}\n`);

// Initialize Health Check use case
const healthCheck = HealthCheck({
    deviceRepository: LabMonitorIoC.decorator.deviceRepository,
    deviceSensorRepository: LabMonitorIoC.decorator.deviceSensorRepository,
    emailAlertSettingRepository: LabMonitorIoC.decorator.emailAlertSettingRepository,
    configRepository: ConfigIoC.decorator.configRepository,
    emailRateLimitRepository: LabMonitorIoC.decorator.emailRateLimitRepository
});

// Run health check
const startTime = Date.now();

console.log("🔍 Running health check...\n");

try {
    const result = await healthCheck({ minutes });

    const duration = Date.now() - startTime;

    console.log("\n╔═══════════════════════════════════════╗");
    console.log("║         HEALTH CHECK RESULTS          ║");
    console.log("╚═══════════════════════════════════════╝");
    console.log(`✅ Status: Complete`);
    console.log(`⏱️  Duration: ${duration}ms`);
    console.log(`\n📊 Statistics:`);
    console.log(`   - Connection checked: ${result.connectionChecked} devices`);
    console.log(`   - Devices checked: ${result.devicesChecked}`);
    console.log(`   - Devices updated: ${result.devicesUpdated}`);
    console.log(`   - Emails sent: ${result.emailsSent}`);
    console.log(`   - Emails skipped: ${result.emailsSkipped}`);

    // Exit with success
    console.log("\n✅ Health check completed successfully!\n");
    process.exit(0);

} catch (error) {
    console.error("\n╔═══════════════════════════════════════╗");
    console.error("║            ERROR OCCURRED             ║");
    console.error("╚═══════════════════════════════════════╝");
    console.error("❌ Health check failed:", error);

    // Exit with error
    process.exit(1);
}
