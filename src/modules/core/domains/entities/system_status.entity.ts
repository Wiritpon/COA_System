export type SystemStatusEntity = {
    os: {
        platform: string;
        release: string;
        arch: string;
        uptime: number;
        hostname: string;
    };
    cpu: {
        model: string;
        speed: number;
        cores: number;
        loadAvg: number[];
    };
    memory: {
        total: number;
        free: number;
        used: number;
        percentage: number;
    };
    process: {
        memoryUsage: NodeJS.MemoryUsage;
        uptime: number;
        version: string;
    };
    cluster?: {
        isPrimary: boolean;
        totalWorkers: number;
        activeWorkers: number;
        workers: Array<{
            pid: number;
            memory: NodeJS.MemoryUsage;
            uptime: number;
            lastSeen: number;
        }>;
    };
    crons?: Array<{
        name: string;
        pattern: string;
        lastRun?: Date;
        lastStatus?: 'success' | 'error';
        lastError?: string;
        lastResult?: any;
    }>;
    timestamp: Date;
}
