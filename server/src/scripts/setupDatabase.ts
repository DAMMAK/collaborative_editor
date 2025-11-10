import { dbPool } from '../database/pool.js';
import { DATABASE_SCHEMA } from '../config/database.js';

/**
 * Database setup script
 * Run with: npm run db:setup
 */
async function setupDatabase() {
    try {
        console.log('Setting up database...\n');

        // Test connection
        console.log('Testing connection...');
        const connected = await dbPool.testConnection();
        if (!connected) {
            throw new Error('Failed to connect to database');
        }
        console.log('Connection successful\n');

        // Initialize schema
        console.log('Creating schema...');
        await dbPool.initializeSchema(DATABASE_SCHEMA);
        console.log('Schema created\n');

        console.log('Database setup complete!');
        process.exit(0);
    } catch (error) {
        console.error('Setup failed:', error);
        process.exit(1);
    }
}

setupDatabase();