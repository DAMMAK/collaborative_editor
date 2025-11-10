import { Router, type Request, type Response } from 'express';
import type {
    PushStepsRequest,
    PushStepsResponse,
    GetStepsResponse,
} from '../types/index.js';
import { StepService } from '../services/stepService.js';
import { WebSocketService } from '../services/websocketService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateBody, validateQuery, rateLimit } from '../middleware/validation.js';
import { logger } from '../services/logger.js';

export function createCollaborationRouter(
    stepService: StepService,
    wsService: WebSocketService
): Router {
    const router = Router();

    /**
     * GET /events - Get steps since version
     */
    router.get(
        '/events',
        validateQuery('getSteps'),
        asyncHandler(async (req: Request, res: Response) => {
            const version = parseInt(req.query.version as string) || 0;

            const steps = await stepService.getStepsSince(version);
            const currentVersion = await stepService.getVersion();

            const response: GetStepsResponse = {
                version: currentVersion,
                steps: steps,
                clientIDs: steps.map(s => s.clientID),
            };

            res.json(response);
        })
    );

    /**
     * POST /events - Push new steps
     */
    router.post(
        '/events',
        validateBody('pushSteps'),
        rateLimit(100, 60000), // 100 requests per minute per client
        asyncHandler(async (req: Request, res: Response) => {
            const { version, clientID, steps } = req.body as PushStepsRequest;

            const result = await stepService.pushSteps(version, clientID, steps);

            if (result.success) {
                // Broadcast to WebSocket clients
                wsService.broadcastNewSteps(
                    result.version,
                    steps.map(step => ({ step, clientID })),
                    clientID
                );

                const response: PushStepsResponse = { version: result.version };
                res.status(200).json(response);
            } else {
                const response: PushStepsResponse = { version: result.version };
                res.status(409).json(response);
            }
        })
    );

    /**
     * GET /stats - Document statistics
     */
    router.get(
        '/stats',
        asyncHandler(async (req: Request, res: Response) => {
            const stats = await stepService.getStats();
            const connectedClients = wsService.getClientCount();

            res.json({
                ...stats,
                connectedClients,
            });
        })
    );

    /**
     * GET /health - Service health check
     */
    router.get('/health', (req: Request, res: Response) => {
        res.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            websocket: {
                connections: wsService.getClientCount(),
            },
        });
    });

    return router;
}