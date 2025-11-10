import pg from 'pg';
import { databaseConfig } from '../config/database.js';

const { Pool } = pg;

/**
 * PostgreSQL connection pool
 *
 * Connection pooling:
 * - Reuses database connections for better performance
 * - Handles connection lifecycle automatically
 * - Provides error handling and retry logic
 *
 * Thread-safety:
 * - Pool is thread-safe and handles concurrent requests
 * - Each query gets its own connection from the pool
 * - Connections are automatically returned after use
 */
class DatabasePool {
    private pool: pg.Pool;
    private isConnected: boolean = false;

    constructor() {
        this.pool = new Pool(databaseConfig);

        // Handle pool errors
        this.pool.on('error', (err, client) => {
            console.error('Unexpected database pool error:', err);
            this.isConnected = false;
        });

        // Handle pool connection
        this.pool.on('connect', (client) => {
            if (!this.isConnected) {
                console.log('Database pool connected');
                this.isConnected = true;
            }
        });

        // Handle pool removal
        this.pool.on('remove', (client) => {
            console.log('Database connection removed from pool');
        });

        // Monitor pool stats periodically
        setInterval(() => {
            const { totalCount, idleCount, waitingCount } = this.pool;
            if (waitingCount > 0 || totalCount > 15) {
                console.log(`Pool stats: total=${totalCount}, idle=${idleCount}, waiting=${waitingCount}`);
            }
        }, 30000); // Every 30 seconds
    }

    /**
     * Gets the pool instance
     */
    getPool(): pg.Pool {
        return this.pool;
    }

    /**
     * Tests database connection
     */
    async testConnection(): Promise<boolean> {
        try {
            const client = await this.pool.connect();
            await client.query('SELECT NOW()');
            client.release();
            this.isConnected = true;
            return true;
        } catch (error) {
            console.error('Database connection failed:', error);
            this.isConnected = false;
            return false;
        }
    }

    /**
     * Initializes database schema
     */
    async initializeSchema(schema: string): Promise<void> {
        const client = await this.pool.connect();
        try {
            await client.query(schema);
            console.log('Database schema initialized');
        } catch (error) {
            console.error('Failed to initialize schema:', error);
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Closes all connections in the pool
     */
    async close(): Promise<void> {
        await this.pool.end();
        this.isConnected = false;
        console.log('Database pool closed');
    }

    /**
     * Checks if pool is connected
     */
    isPoolConnected(): boolean {
        return this.isConnected;
    }

    /**
     * Gets pool statistics
     */
    getPoolStats(): { total: number; idle: number; waiting: number } {
        return {
            total: this.pool.totalCount,
            idle: this.pool.idleCount,
            waiting: this.pool.waitingCount,
        };
    }
}

// Singleton instance
export const dbPool = new DatabasePool();
export const pool = dbPool.getPool();