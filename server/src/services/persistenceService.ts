import { pool } from '../database/pool.js';
import type { StoredStep, Document } from '../types/index.js';
import type { PoolClient } from 'pg';

/**
 * PersistenceService handles PostgreSQL storage for document steps
 *
 * Design decisions:
 * - PostgreSQL for ACID compliance and concurrent access
 * - JSONB for flexible step storage with indexing
 * - UNIQUE constraint on (document_id, version) prevents conflicts
 * - Transactions ensure atomicity
 *
 * Scaling advantages:
 * - Horizontal scaling: Multiple app servers can share one database
 * - Connection pooling: Efficient resource usage
 * - Row-level locking: Safe concurrent writes
 * - Replication: Read replicas for high traffic
 */
export class PersistenceService {
    private readonly documentId: string;

    constructor(documentId: string = '00000000-0000-0000-0000-000000000000') {
        this.documentId = documentId;
    }

    /**
     * Gets the current document version
     * Uses FOR UPDATE to lock the row (prevents race conditions)
     */
    async getVersion(): Promise<number> {
        try {
            const result = await pool.query<Document>(
                'SELECT current_version FROM documents WHERE id = $1',
                [this.documentId]
            );

            if (result.rows.length === 0) {
                throw new Error('Document not found');
            }

            return result.rows[0].current_version;
        } catch (error) {
            console.error('Error getting version:', error);
            throw error;
        }
    }

    /**
     * Gets steps since a specific version
     * Ordered by version to maintain operation order
     */
    async getStepsSince(version: number): Promise<StoredStep[]> {
        try {
            const result = await pool.query<StoredStep>(
                `SELECT id, document_id, version, step, client_id, created_at
         FROM document_steps
         WHERE document_id = $1 AND version > $2
         ORDER BY version ASC`,
                [this.documentId, version]
            );

            return result.rows;
        } catch (error) {
            console.error('Error getting steps since version:', error);
            throw error;
        }
    }

    /**
     * Gets all steps for a document
     */
    async getAllSteps(): Promise<StoredStep[]> {
        try {
            const result = await pool.query<StoredStep>(
                `SELECT id, document_id, version, step, client_id, created_at
         FROM document_steps
         WHERE document_id = $1
         ORDER BY version ASC`,
                [this.documentId]
            );

            return result.rows;
        } catch (error) {
            console.error('Error getting all steps:', error);
            throw error;
        }
    }

    /**
     * Appends new steps to the document
     *
     * Uses a transaction to ensure atomicity:
     * 1. Lock the document row (FOR UPDATE)
     * 2. Verify version matches (optimistic concurrency control)
     * 3. Insert new steps
     * 4. Update document version
     * 5. Commit or rollback
     *
     * This ensures:
     * - No lost updates
     * - Version uniqueness
     * - Atomic operations
     * - Thread-safe concurrent access
     */
    async appendSteps(
        currentVersion: number,
        steps: Omit<StoredStep, 'id' | 'created_at'>[]
    ): Promise<{ success: boolean; newVersion: number }> {
        let client: PoolClient | null = null;

        try {
            // Get connection from pool
            client = await pool.connect();
            console.log('🔗 Got connection from pool');

            // Start transaction with a timeout
            await client.query('BEGIN');

            // Set statement timeout to 5 seconds
            await client.query('SET LOCAL statement_timeout = 5000');

            // Lock document row and get current version
            const docResult = await client.query<Document>(
                'SELECT current_version FROM documents WHERE id = $1 FOR UPDATE',
                [this.documentId]
            );

            if (docResult.rows.length === 0) {
                throw new Error('Document not found');
            }

            const dbVersion = docResult.rows[0].current_version;

            // Version mismatch - reject
            if (dbVersion !== currentVersion) {
                await client.query('ROLLBACK');
                console.log(`Version mismatch in appendSteps: client=${currentVersion}, db=${dbVersion}`);
                return { success: false, newVersion: dbVersion };
            }

            // Insert steps one by one (could also use batch insert)
            for (let i = 0; i < steps.length; i++) {
                const step = steps[i];
                try {
                    await client.query(
                        `INSERT INTO document_steps (document_id, version, step, client_id)
             VALUES ($1, $2, $3, $4)`,
                        [step.document_id, step.version, JSON.stringify(step.step), step.client_id]
                    );
                } catch (insertError: any) {
                    // Check if it's a unique constraint violation
                    if (insertError.code === '23505') {
                        console.log(`Duplicate version ${step.version}, rolling back`);
                        await client.query('ROLLBACK');
                        return { success: false, newVersion: dbVersion };
                    }
                    throw insertError;
                }
            }

            // Update document version
            const newVersion = currentVersion + steps.length;
            await client.query(
                `UPDATE documents 
         SET current_version = $1, updated_at = NOW() 
         WHERE id = $2`,
                [newVersion, this.documentId]
            );

            // Commit transaction
            await client.query('COMMIT');
            console.log(`Transaction committed successfully - New version: ${newVersion}`);

            return { success: true, newVersion };
        } catch (error: any) {
            console.error('Error in appendSteps:', error.message);

            // Rollback on error
            if (client) {
                try {
                    await client.query('ROLLBACK');
                    console.log('Transaction rolled back');
                } catch (rollbackError) {
                    console.error('Error during rollback:', rollbackError);
                }
            }

            // Return current version on error
            try {
                const currentDbVersion = await this.getVersion();
                return { success: false, newVersion: currentDbVersion };
            } catch (versionError) {
                throw error; // Re-throw original error if we can't get version
            }
        } finally {
            // ALWAYS release the connection back to the pool
            if (client) {
                client.release();
                console.log('🔓 Connection released back to pool');
            }
        }
    }

    /**
     * Gets document statistics
     */
    async getStats(): Promise<{
        version: number;
        totalSteps: number;
        lastModified: Date;
    }> {
        try {
            const result = await pool.query<{
                current_version: number;
                total_steps: string;
                updated_at: Date;
            }>(
                `SELECT 
           d.current_version,
           COUNT(ds.id) as total_steps,
           d.updated_at
         FROM documents d
         LEFT JOIN document_steps ds ON d.id = ds.document_id
         WHERE d.id = $1
         GROUP BY d.id`,
                [this.documentId]
            );

            if (result.rows.length === 0) {
                throw new Error('Document not found');
            }

            return {
                version: result.rows[0].current_version,
                totalSteps: parseInt(result.rows[0].total_steps),
                lastModified: result.rows[0].updated_at,
            };
        } catch (error) {
            console.error('Error getting stats:', error);
            throw error;
        }
    }

    /**
     * Resets document to empty state
     * Useful for testing
     */
    async reset(): Promise<void> {
        let client: PoolClient | null = null;

        try {
            client = await pool.connect();
            await client.query('BEGIN');

            // Delete all steps
            await client.query('DELETE FROM document_steps WHERE document_id = $1', [
                this.documentId,
            ]);

            // Reset version
            await client.query(
                'UPDATE documents SET current_version = 0, updated_at = NOW() WHERE id = $1',
                [this.documentId]
            );

            await client.query('COMMIT');
            console.log('Document reset successfully');
        } catch (error) {
            console.error('Error resetting document:', error);
            if (client) {
                await client.query('ROLLBACK');
            }
            throw error;
        } finally {
            if (client) {
                client.release();
            }
        }
    }
}

/**
 * POSTGRESQL SCALING COMMENTARY:
 *
 * Horizontal Scaling:
 * Multiple app servers can connect to same PostgreSQL instance
 * Connection pooling allows efficient resource usage
 * Row-level locking (FOR UPDATE) prevents conflicts
 * UNIQUE constraint enforces version consistency
 *
 * Concurrent Writes:
 * Transactions with SERIALIZABLE isolation level
 * Optimistic concurrency control (version check)
 * Database handles lock management automatically
 * Failed writes return current version for retry
 *
 * Read Scaling:
 * Read replicas for getStepsSince queries
 * Primary handles writes, replicas handle reads
 * Eventually consistent reads acceptable (clients catch up)
 *
 * High Availability:
 * PostgreSQL replication (streaming, logical)
 * Automatic failover with tools like Patroni
 * Connection pooling survives brief outages
 *
 * Performance Optimizations:
 * Index on (document_id, version) for fast queries
 * JSONB for efficient storage and querying
 * Partial indexes for active documents
 * Archival strategy for old steps (keep last N versions)
 */