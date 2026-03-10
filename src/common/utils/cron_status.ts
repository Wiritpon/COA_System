export type CronStatus = {
    name: string;
    pattern: string;
    lastRun?: Date;
    lastStatus?: 'success' | 'error';
    lastError?: string;
    lastResult?: any;
};

class CronStatusTracker {
    private statuses = new Map<string, CronStatus>();

    register(name: string, pattern: string) {
        if (!this.statuses.has(name)) {
            this.statuses.set(name, { name, pattern });
        }
    }

    update(name: string, status: Partial<CronStatus>) {
        const current = this.statuses.get(name);
        if (current) {
            this.statuses.set(name, { ...current, ...status });
        }
    }

    getAll(): CronStatus[] {
        return Array.from(this.statuses.values());
    }
}

export const cronStatusTracker = new CronStatusTracker();

// For primary process access in cluster mode
if (typeof global !== 'undefined') {
    (global as any).cronStatusTracker = cronStatusTracker;
}
