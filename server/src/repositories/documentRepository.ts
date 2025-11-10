import { pool } from '../database/pool.js';
import type { PoolClient } from 'pg';
import type { Document } from '../types/index.js';

/**
 * DocumentRepository - Data access layer for documents
 * Separates database logic from business logic
 */
export class DocumentRepository {
    /**
     * Find document by ID
     */
    async findById(id: string): Promise<Document | null> {
        const result = await pool.query<Document>(
            'SELECT * FROM documents WHERE id = $1',
            [id]
        );
        return result.rows[0] || null;
    }

    /**
     * Update document version atomically
     */
    async updateVersion(
        client: PoolClient,
        documentId: string,
        newVersion: number
    ): Promise<void> {
        await client.query(
            'UPDATE documents SET current_version = $1, updated_at = NOW() WHERE id = $2',
            [newVersion, documentId]
        );
    }

    /**
     * Get current version with row lock
     */
    async getCurrentVersionForUpdate(
        client: PoolClient,
        documentId: string
    ): Promise<number> {
        const result = await client.query<Document>(
            'SELECT current_version FROM documents WHERE id = $1 FOR UPDATE',
            [documentId]
        );

        if (result.rows.length === 0) {
            throw new Error(`Document ${documentId} not found`);
        }

        return result.rows[0].current_version;
    }
}