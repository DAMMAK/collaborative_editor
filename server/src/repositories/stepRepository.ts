import { pool } from '../database/pool.js';
import type { PoolClient } from 'pg';
import type { StoredStep } from '../types/index.js';

/**
 * StepRepository - Data access layer for steps
 */
export class StepRepository {
    /**
     * Get steps since a specific version
     */
    async findSince(documentId: string, version: number): Promise<StoredStep[]> {
        const result = await pool.query<StoredStep>(
            `SELECT id, document_id, version, step, client_id, created_at
       FROM document_steps
       WHERE document_id = $1 AND version > $2
       ORDER BY version ASC`,
            [documentId, version]
        );
        return result.rows;
    }

    /**
     * Batch insert steps within a transaction
     */
    async batchInsert(
        client: PoolClient,
        steps: Array<Omit<StoredStep, 'id' | 'created_at'>>
    ): Promise<void> {
        if (steps.length === 0) return;

        // Build batch insert query
        const values: any[] = [];
        const placeholders = steps.map((_, idx) => {
            const base = idx * 4;
            values.push(
                steps[idx].document_id,
                steps[idx].version,
                JSON.stringify(steps[idx].step),
                steps[idx].client_id
            );
            return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
        }).join(', ');

        const query = `
      INSERT INTO document_steps (document_id, version, step, client_id)
      VALUES ${placeholders}
    `;

        await client.query(query, values);
    }

    /**
     * Count total steps for a document
     */
    async countByDocument(documentId: string): Promise<number> {
        const result = await pool.query<{ count: string }>(
            'SELECT COUNT(*) as count FROM document_steps WHERE document_id = $1',
            [documentId]
        );
        return parseInt(result.rows[0].count);
    }
}