import { pool } from '../database/pool.js';

/**
 * Database reset script
 * Run with: npm run db:reset
 *
 * WARNING: This deletes all data!
 */
async function resetDatabase() {
    try {
        console.log('WARNING: This will delete all data!');
        console.log('Resetting database...\n');

        // Drop tables
        console.log('Dropping tables...');
        await pool.query('DROP TABLE IF EXISTS document_steps CASCADE');
        await pool.query('DROP TABLE IF EXISTS documents CASCADE');
        console.log('Tables dropped\n');

        console.log('Database reset complete!');
        console.log('Run "npm run db:setup" to recreate schema');

        process.exit(0);
    } catch (error) {
        console.error('Reset failed:', error);
        process.exit(1);
    }
}

resetDatabase();