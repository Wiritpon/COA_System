import { Elysia } from 'elysia';
import pino from 'pino';
import path from 'path';

const logDir = path.join(process.cwd(), 'logs');

export const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
}, pino.transport({
    targets: [
        {
            target: 'pino-pretty',
            level: 'info',
            options: {
                colorize: true,
                ignore: 'pid,hostname',
                translateTime: 'SYS:standard',
            }
        },
        {
            target: 'pino-roll',
            level: 'info',
            options: {
                file: path.join(logDir, 'app.log'),
                frequency: 'daily',
                mkdir: true,
                size: '10m', // Rotate when file size exceeds 10MB
                limit: {
                    count: 7 // Keep 7 logs
                }
            }
        }
    ]
}));

export const LogMiddleware = new Elysia({ name: 'log-middleware' })
    .derive({ as: 'global' }, () => ({
        _startTime: Date.now()
    }))
    .onAfterHandle({ as: 'global' }, ({ request, set, _startTime }) => {
        const { method, url } = request;
        const duration = Date.now() - (_startTime || Date.now());

        logger.info({
            method,
            url,
            status: set.status,
            duration: `${duration}ms`,
        }, `[HTTP] ${method} ${url} ${set.status}`);
    })
    .onError({ as: 'global' }, ({ request, error, set, _startTime }) => {
        const { method, url } = request;
        const errorMsg = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : undefined;
        const duration = Date.now() - (_startTime || Date.now());

        logger.error({
            method,
            url,
            status: set.status,
            error: errorMsg,
            stack: errorStack,
            duration: `${duration}ms`,
        }, `[HTTP Error] ${method} ${url} ${errorMsg}`);
    })
    .macro({
        log: (enabled?: boolean) => {
            // This macro can be used to override settings per route if needed
            return {
                // Future expansion: could add per-route log disabling logic here
            }
        }
    });

export const logRequest = LogMiddleware;
