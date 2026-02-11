import { DEVICE_DANGER_STATUS } from "../../../domains/valueObject";
import { IEmailRateLimitRepository } from "../../../domains/repositories/email_rate_limit.repository";

interface CheckEmailRateLimitDeps {
    emailRateLimitRepository: IEmailRateLimitRepository;
}

interface CheckEmailRateLimitProps {
    deviceId: number;
    currentStatus: string; // 'WARNING' or 'NORMAL'
    warningFingerprint?: string;
}

interface CheckEmailRateLimitResult {
    shouldSend: boolean;
    reason: string;
    nextAllowedAt?: Date;
}

/**
 * Check if email should be sent based on rate limiting rules using database storage:
 * 1. First time status changes to WARNING: Send immediately
 * 2. Status still WARNING: Send every 30 minutes
 * 3. Warning fingerprint changed: Send immediately (reset rate limit)
 * 4. Status changes to NORMAL: Clear rate limit
 */
export const CheckEmailRateLimit = (deps: CheckEmailRateLimitDeps) =>
    async (props: CheckEmailRateLimitProps): Promise<CheckEmailRateLimitResult> => {

        const { deviceId, currentStatus, warningFingerprint } = props;
        const { emailRateLimitRepository } = deps;

        const now = new Date();

        // If status is NORMAL, clear rate limit and don't send
        if (currentStatus !== DEVICE_DANGER_STATUS.WARNING) {
            await emailRateLimitRepository.deleteByDeviceId({ deviceId });
            return {
                shouldSend: false,
                reason: `Device status is ${currentStatus}`
            };
        }

        const state = await emailRateLimitRepository.findByDeviceId({ deviceId });

        // If no previous state, this is first warning - send immediately
        if (!state) {
            await emailRateLimitRepository.upsert({
                entity: {
                    device_id: deviceId,
                    last_sent_at: now,
                    sent_count: 1,
                    warning_fingerprint: warningFingerprint
                }
            });
            return {
                shouldSend: true,
                reason: 'First warning alert'
            };
        }

        // Check if warning fingerprint changed (new sensors added or removed)
        if (warningFingerprint && state.warning_fingerprint !== warningFingerprint) {
            await emailRateLimitRepository.upsert({
                entity: {
                    device_id: deviceId,
                    last_sent_at: now,
                    sent_count: state.sent_count + 1,
                    warning_fingerprint: warningFingerprint
                }
            });
            return {
                shouldSend: true,
                reason: 'Warning sensors changed - resetting rate limit'
            };
        }

        // Check if 30 minutes have passed since last email
        const lastSentAtTime = state.last_sent_at instanceof Date ? state.last_sent_at.getTime() : new Date(state.last_sent_at).getTime();
        const minutesSinceLastSent = (now.getTime() - lastSentAtTime) / (1000 * 60);
        const RATE_LIMIT_MINUTES = 30;

        if (minutesSinceLastSent >= RATE_LIMIT_MINUTES) {
            await emailRateLimitRepository.upsert({
                entity: {
                    device_id: deviceId,
                    last_sent_at: now,
                    sent_count: state.sent_count + 1,
                    warning_fingerprint: warningFingerprint
                }
            });
            return {
                shouldSend: true,
                reason: `Rate limit passed (${Math.floor(minutesSinceLastSent)} minutes since last email)`
            };
        }

        // Rate limit not passed yet
        const nextAllowedAt = new Date(lastSentAtTime + (RATE_LIMIT_MINUTES * 60 * 1000));
        return {
            shouldSend: false,
            reason: `Rate limit active (${Math.floor(RATE_LIMIT_MINUTES - minutesSinceLastSent)} minutes remaining)`,
            nextAllowedAt
        };
    };
