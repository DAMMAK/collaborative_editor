import express, { type Express } from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { StepService } from './services/stepService.js';
import { WebSocketService } from './services/websocketService.js';
import { createCollaborationRouter } from './routes/collaboration.js';
import { dbPool } from './database/pool.js';
import { DATABASE_SCHEMA } from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger, LogLevel } from './services/logger.js';

const PORT = process.env.PORT || 4000;
const app: Express = express();
const httpServer = createServer(app);

// Set log level
logger.setLevel(
    process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG
);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.path}`, {
        query: req.query,
        ip: req.ip,
    });
    next();
});

async function startServer(): Promise<void> {
    try {
        logger.info('Starting Collaborative Editor Server');

        // Database connection
        logger.info('Connecting to PostgreSQL');
        const connected = await dbPool.testConnection();
        if (!connected) {
            throw new Error('Failed to connect to database');
        }

        // Initialize schema
        logger.info('Initializing database schema');
        await dbPool.initializeSchema(DATABASE_SCHEMA);

        // Initialize services
        logger.info('Initializing services');
        const stepService = new StepService();
        await stepService.initialize();

        const wsService = new WebSocketService(httpServer);

        // Mount routes
        app.use('/api/collab', createCollaborationRouter(stepService, wsService));

        // Global error handler (must be last)
        app.use(errorHandler);

        // Start server
        httpServer.listen(PORT, () => {
            logger.info('Server ready', {
                port: PORT,
                environment: process.env.NODE_ENV || 'development',
            });
        });

        // Graceful shutdown
        const shutdown = async () => {
            logger.info('Shutting down gracefully');
            wsService.close();
            await dbPool.close();
            httpServer.close(() => {
                logger.info('Server closed');
                process.exit(0);
            });
        };

        process.on('SIGTERM', shutdown);
        process.on('SIGINT', shutdown);
    } catch (error) {
        logger.error('Failed to start server', error as Error);
        process.exit(1);
    }
}

startServer();