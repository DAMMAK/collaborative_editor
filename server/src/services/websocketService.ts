import { WebSocketServer, WebSocket } from 'ws';
import { Server as HTTPServer } from 'http';
import {
    WSMessageType,
} from '../types/index.js';
import type {
    WSMessage,
    WSNewStepsMessage,
    WSVersionUpdateMessage,
    WSConnectedMessage,
    StepData,  // ✅ Add this import
} from '../types/index.js';

/**
 * WebSocketService manages real-time connections
 *
 * Responsibilities:
 * - Manage WebSocket connections
 * - Broadcast updates to all connected clients
 * - Handle client disconnections
 * - Provide heartbeat/ping-pong for connection health
 */
export class WebSocketService {
    private wss: WebSocketServer;
    private clients: Set<WebSocket> = new Set();
    private pingInterval: NodeJS.Timeout | null = null;

    constructor(server: HTTPServer) {
        this.wss = new WebSocketServer({
            server,
            path: '/ws',
        });

        this.initialize();
    }

    private initialize(): void {
        console.log('WebSocket server initialized');

        this.wss.on('connection', (ws: WebSocket, req) => {
            const clientIp = req.socket.remoteAddress;
            console.log(`New WebSocket connection from ${clientIp}`);

            this.handleConnection(ws);
        });

        // Start heartbeat
        this.startHeartbeat();
    }

    private handleConnection(ws: WebSocket): void {
        // Add to clients set
        this.clients.add(ws);

        // Mark as alive
        (ws as any).isAlive = true;

        // Handle pong responses
        ws.on('pong', () => {
            (ws as any).isAlive = true;
        });

        // Handle messages from client
        ws.on('message', (data: Buffer) => {
            try {
                const message = JSON.parse(data.toString()) as WSMessage;
                this.handleMessage(ws, message);
            } catch (error) {
                console.error('Failed to parse WebSocket message:', error);
            }
        });

        // Handle disconnection
        ws.on('close', () => {
            console.log('Client disconnected');
            this.clients.delete(ws);
        });

        // Handle errors
        ws.on('error', (error) => {
            console.error('WebSocket error:', error);
            this.clients.delete(ws);
        });

        // Send connected confirmation
        this.sendToClient(ws, {
            type: WSMessageType.CONNECTED,
            data: {
                message: 'Connected to collaboration server',
            },
        });

        console.log(`Total clients: ${this.clients.size}`);
    }

    private handleMessage(ws: WebSocket, message: WSMessage): void {
        switch (message.type) {
            case WSMessageType.PING:
                this.sendToClient(ws, {
                    type: WSMessageType.PONG,
                    data: { timestamp: Date.now() },
                });
                break;
            default:
                console.log('Received message:', message.type);
        }
    }

    /**
     * Broadcasts new steps to all connected clients except sender
     */
    broadcastNewSteps(
        version: number,
        steps: StepData[],  // Changed from Array<{ step: unknown; clientID: string }>
        senderClientId?: string
    ): void {
        const message: WSNewStepsMessage = {
            type: WSMessageType.NEW_STEPS,
            data: {
                version,
                steps,
            },
        };

        console.log(`Broadcasting ${steps.length} new step(s) to ${this.clients.size} client(s)`);

        this.broadcast(message, senderClientId);
    }

    /**
     * Broadcasts version update to all clients
     */
    broadcastVersionUpdate(version: number): void {
        const message: WSVersionUpdateMessage = {
            type: WSMessageType.VERSION_UPDATE,
            data: { version },
        };

        this.broadcast(message);
    }

    /**
     * Sends message to specific client
     */
    private sendToClient(ws: WebSocket, message: WSMessage): void {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    }

    /**
     * Broadcasts message to all connected clients
     */
    private broadcast(message: WSMessage, excludeClientId?: string): void {
        const messageStr = JSON.stringify(message);

        this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                // TODO: If we store clientId on the WebSocket, we can exclude sender
                client.send(messageStr);
            }
        });
    }

    /**
     * Starts heartbeat to detect dead connections
     */
    private startHeartbeat(): void {
        this.pingInterval = setInterval(() => {
            this.clients.forEach((ws) => {
                if ((ws as any).isAlive === false) {
                    console.log('Terminating dead connection');
                    this.clients.delete(ws);
                    return ws.terminate();
                }

                (ws as any).isAlive = false;
                ws.ping();
            });
        }, 30000); // Every 30 seconds
    }

    /**
     * Gets number of connected clients
     */
    getClientCount(): number {
        return this.clients.size;
    }

    /**
     * Closes all connections
     */
    close(): void {
        console.log('Closing WebSocket server');

        if (this.pingInterval) {
            clearInterval(this.pingInterval);
        }

        this.clients.forEach((client) => {
            client.close();
        });

        this.wss.close();
    }
}