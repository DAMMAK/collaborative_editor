import { config } from 'dotenv';

// Load environment variables
config();

/**
 * Database configuration
 * Loads from environment variables with sensible defaults
 * for development
 */
export const databaseConfig = {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432'),
    database: process.env.DATABASE_NAME || 'collaborative_editor',
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',

    // Connection pool settings - INCREASED
    max: 20,                          // Maximum number of clients in the pool
    min: 2,                           // Minimum number of clients to keep
    idleTimeoutMillis: 30000,         // Close idle clients after 30 seconds
    connectionTimeoutMillis: 5000,    // Return error after 5 seconds if connection cannot be established

    // Statement timeout
    statement_timeout: 10000,         // 10 seconds max per query
    query_timeout: 10000,
};

/**
 * Database schema SQL
 *
 * Design decisions:
 * - SERIAL for auto-incrementing version (atomic, thread-safe)
 * - UNIQUE constraint on (document_id, version) prevents duplicate versions
 * - JSONB for step data (indexed, queryable, efficient)
 * - Timestamp for audit trail
 * - Index on (document_id, version) for fast queries
 */
export const DATABASE_SCHEMA = `
-- Documents table stores document metadata
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL DEFAULT 'Untitled Document',
  current_version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Document steps table stores the operational transform history
CREATE TABLE IF NOT EXISTS document_steps (
  id SERIAL PRIMARY KEY,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  step JSONB NOT NULL,
  client_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure version uniqueness per document (critical for OT algorithm)
  CONSTRAINT unique_document_version UNIQUE(document_id, version)
);

-- Index for fast version-based queries
CREATE INDEX IF NOT EXISTS idx_document_steps_version 
  ON document_steps(document_id, version);

-- Index for client-based queries (useful for analytics)
CREATE INDEX IF NOT EXISTS idx_document_steps_client 
  ON document_steps(client_id);

-- Insert default document if it doesn't exist
INSERT INTO documents (id, title)
VALUES ('00000000-0000-0000-0000-000000000000', 'Shared Document')
ON CONFLICT (id) DO NOTHING;
`;