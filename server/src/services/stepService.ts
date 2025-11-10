import type { Step, StepData, StoredStep } from '../types/index.js';
import { DocumentRepository } from '../repositories/documentRepository.js';
import { StepRepository } from '../repositories/stepRepository.js';
import { pool } from '../database/pool.js';
import { logger } from './logger.js';
import type { PoolClient } from 'pg';


/**
 * StepService manages the operational transform logic with PostgreSQL
 *
 * Key improvements with PostgreSQL:
 * - Database ensures version uniqueness (UNIQUE constraint)
 * - Transactions provide atomicity
 * - Concurrent access is safe (row-level locking)
 * - Persistence is guaranteed (ACID compliance)
 */
export class StepService {
    private documentId: string;
    private documentRepo: DocumentRepository;
    private stepRepo: StepRepository;

    constructor(documentId: string = '00000000-0000-0000-0000-000000000000') {
        this.documentId = documentId;
        this.documentRepo = new DocumentRepository();
        this.stepRepo = new StepRepository();
    }

    async initialize(): Promise<void> {
        const doc = await this.documentRepo.findById(this.documentId);
        if (!doc) {
            throw new Error(`Document ${this.documentId} not found`);
        }

        const count = await this.stepRepo.countByDocument(this.documentId);

        logger.info('Document initialized', {
            documentId: this.documentId,
            version: doc.current_version,
            totalSteps: count,
        });
    }

    async getVersion(): Promise<number> {
        const doc = await this.documentRepo.findById(this.documentId);
        if (!doc) {
            throw new Error(`Document ${this.documentId} not found`);
        }
        return doc.current_version;
    }

    async getStepsSince(version: number): Promise<StepData[]> {
        const steps = await this.stepRepo.findSince(this.documentId, version);
        return steps.map(stored => ({
            step: stored.step,
            clientID: stored.client_id,
        }));
    }

    /**
     * Push steps with optimistic locking
     */
    async pushSteps(
        clientVersion: number,
        clientID: string,
        steps: Step[]
    ): Promise<{ success: boolean; version: number }> {
        let client: PoolClient | null = null;

        try {
            client = await pool.connect();
            await client.query('BEGIN');
            await client.query('SET LOCAL statement_timeout = 5000');

            logger.debug('Push steps request', {
                clientVersion,
                clientID: clientID.substring(0, 20),
                stepCount: steps.length,
            });

            // Get current version with lock
            const dbVersion = await this.documentRepo.getCurrentVersionForUpdate(
                client,
                this.documentId
            );

            // Optimistic locking: version must match
            if (dbVersion !== clientVersion) {
                await client.query('ROLLBACK');
                logger.warn('Version conflict', {
                    clientVersion,
                    dbVersion,
                    clientID: clientID.substring(0, 20),
                });
                return { success: false, version: dbVersion };
            }

            // Prepare steps for insertion
            const storedSteps: Array<Omit<StoredStep, 'id' | 'created_at'>> = steps.map(
                (step, index) => ({
                    document_id: this.documentId,
                    version: clientVersion + index + 1,
                    step: step,
                    client_id: clientID,
                })
            );

            // Batch insert steps
            await this.stepRepo.batchInsert(client, storedSteps);

            // Update document version
            const newVersion = clientVersion + steps.length;
            await this.documentRepo.updateVersion(client, this.documentId, newVersion);

            await client.query('COMMIT');

            logger.info('Steps pushed successfully', {
                clientID: clientID.substring(0, 20),
                stepCount: steps.length,
                newVersion,
            });

            return { success: true, version: newVersion};
        } catch (error) {
            if (client) {
                await client.query('ROLLBACK');
            }

            logger.error('Failed to push steps', error as Error, {
                clientVersion,
                clientID: clientID.substring(0, 20),
            });

            // Return current version on error
            const currentVersion = await this.getVersion();
            return { success: false, version: currentVersion };
        } finally {
            if (client) {
                client.release();
            }
        }
    }

    async getStats(): Promise<{
        version: number;
        totalSteps: number;
        lastModified: Date;
    }> {
        const doc = await this.documentRepo.findById(this.documentId);
        if (!doc) {
            throw new Error(`Document ${this.documentId} not found`);
        }

        const totalSteps = await this.stepRepo.countByDocument(this.documentId);

        return {
            version: doc.current_version,
            totalSteps,
            lastModified: doc.updated_at,
        };
    }
}