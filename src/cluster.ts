import cluster from 'node:cluster'
import os from 'node:os'
import process from 'node:process'
import { cronStatusTracker } from './common/utils/cron_status'


if (cluster.isPrimary) {
    const workerStats = new Map<number, any>();

    cluster.on('message', (worker, message) => {
        if (message.type === 'HEARTBEAT') {
            workerStats.set(worker.process.pid!, {
                pid: worker.process.pid,
                memory: message.memory,
                uptime: message.uptime,
                lastSeen: Date.now()
            });
        }
        if (message.type === 'GET_CLUSTER_STATUS') {
            // Clean up old workers
            const now = Date.now();
            for (const [pid, stats] of workerStats.entries()) {
                if (now - stats.lastSeen > 10000) {
                    workerStats.delete(pid);
                }
            }
            worker.send({
                type: 'CLUSTER_STATUS_RESPONSE',
                data: {
                    isPrimary: true,
                    totalWorkers: Object.keys(cluster.workers!).length,
                    activeWorkers: workerStats.size,
                    workers: Array.from(workerStats.values()),
                    crons: cronStatusTracker.getAll()
                }
            });
        }
    });

    //run cron
    await import('./cron')

    const numCPUs = os.availableParallelism();
    const numWorkers = Math.max(1, numCPUs - 2);

    for (let i = 0; i < numWorkers; i++)
        cluster.fork()

    cluster.on('exit', (worker, code, signal) => {
        console.log(`Worker ${worker.process.pid} died. Forking a new one...`);
        workerStats.delete(worker.process.pid!);
        cluster.fork();
    });
} else {
    // Worker logic
    setInterval(() => {
        process.send?.({
            type: 'HEARTBEAT',
            memory: process.memoryUsage(),
            uptime: process.uptime()
        });
    }, 5000);

    // Global handler for cluster status requests
    let lastStatusRequest: any = null;
    let statusResolve: ((value: any) => void) | null = null;

    process.on('message', (message: any) => {
        if (message.type === 'CLUSTER_STATUS_RESPONSE') {
            if (statusResolve) {
                statusResolve(message.data);
                statusResolve = null;
            }
        }
    });

    (global as any).getClusterStatus = () => {
        return new Promise((resolve) => {
            statusResolve = resolve;
            process.send?.({ type: 'GET_CLUSTER_STATUS' });
            // Timeout if no response
            setTimeout(() => {
                if (statusResolve) {
                    resolve(null);
                    statusResolve = null;
                }
            }, 1000);
        });
    };

    (global as any).getCronStatus = () => cronStatusTracker.getAll();

    await import('./index')
    console.log(`Worker ${process.pid} started`)
}