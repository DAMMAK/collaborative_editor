/**
 * Structured logging service
 */
export enum LogLevel {
    DEBUG = 'DEBUG',
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
}

interface LogContext {
    [key: string]: any;
}

class Logger {
    private level: LogLevel = LogLevel.INFO;

    setLevel(level: LogLevel): void {
        this.level = level;
    }

    private shouldLog(level: LogLevel): boolean {
        const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
        return levels.indexOf(level) >= levels.indexOf(this.level);
    }

    private log(level: LogLevel, message: string, context?: LogContext): void {
        if (!this.shouldLog(level)) return;

        const logEntry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            ...context,
        };

        // In production, send to logging service (DataDog, CloudWatch, etc.)
        if (process.env.NODE_ENV === 'production') {
            // TODO: Send to external logging service
            console.log(JSON.stringify(logEntry));
        } else {
            // Development: Pretty print
            const emoji = {
                [LogLevel.DEBUG]: '🔍',
                [LogLevel.INFO]: 'ℹ️',
                [LogLevel.WARN]: '⚠️',
                [LogLevel.ERROR]: '❌',
            }[level];

            console.log(`${emoji} [${level}] ${message}`, context || '');
        }
    }

    debug(message: string, context?: LogContext): void {
        this.log(LogLevel.DEBUG, message, context);
    }

    info(message: string, context?: LogContext): void {
        this.log(LogLevel.INFO, message, context);
    }

    warn(message: string, context?: LogContext): void {
        this.log(LogLevel.WARN, message, context);
    }

    error(message: string, error?: Error, context?: LogContext): void {
        this.log(LogLevel.ERROR, message, {
            ...context,
            error: error?.message,
            stack: error?.stack,
        });
    }
}

export const logger = new Logger();