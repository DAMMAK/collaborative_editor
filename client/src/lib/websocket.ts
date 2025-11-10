/**
 * WebSocket client for real-time collaboration
 */

export enum WSMessageType {
    CONNECTED = 'connected',
    NEW_STEPS = 'new_steps',
    VERSION_UPDATE = 'version_update',
    ERROR = 'error',
    PING = 'ping',
    PONG = 'pong',
}

export interface WSMessage {
    type: WSMessageType;
    data?: any;
}

export interface WSCallbacks {
    onConnected?: () => void;
    onNewSteps?: (data: { version: number; steps: any[] }) => void;
    onVersionUpdate?: (data: { version: number }) => void;
    onError?: (error: string) => void;
    onDisconnected?: () => void;
}

export class WebSocketClient {
    private ws: WebSocket | null = null;
    private url: string;
    private callbacks: WSCallbacks;
    private reconnectAttempts: number = 0;
    private maxReconnectAttempts: number = 5;
    private reconnectDelay: number = 1000;
    private isIntentionallyClosed: boolean = false;

    constructor(url: string, callbacks: WSCallbacks) {
        this.url = url;
        this.callbacks = callbacks;
    }

    connect(): void {
        console.log('Connecting to WebSocket:', this.url);
        this.isIntentionallyClosed = false;

        try {
            this.ws = new WebSocket(this.url);
            this.setupEventHandlers();
        } catch (error) {
            console.error('Failed to create WebSocket:', error);
            this.callbacks.onError?.('Failed to connect to WebSocket');
        }
    }

    private setupEventHandlers(): void {
        if (!this.ws) return;

        this.ws.onopen = () => {
            console.log('WebSocket connected');
            this.reconnectAttempts = 0;
            this.callbacks.onConnected?.();
        };

        this.ws.onmessage = (event) => {
            try {
                const message: WSMessage = JSON.parse(event.data);
                this.handleMessage(message);
            } catch (error) {
                console.error('Failed to parse WebSocket message:', error);
            }
        };

        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            this.callbacks.onError?.('WebSocket connection error');
        };

        this.ws.onclose = (event) => {
            console.log('WebSocket closed:', event.code, event.reason);
            this.callbacks.onDisconnected?.();

            // Attempt to reconnect unless intentionally closed
            if (!this.isIntentionallyClosed) {
                this.attemptReconnect();
            }
        };
    }

    private handleMessage(message: WSMessage): void {
        console.log('WebSocket message:', message.type);

        switch (message.type) {
            case WSMessageType.CONNECTED:
                console.log('Server confirmed connection');
                break;

            case WSMessageType.NEW_STEPS:
                this.callbacks.onNewSteps?.(message.data);
                break;

            case WSMessageType.VERSION_UPDATE:
                this.callbacks.onVersionUpdate?.(message.data);
                break;

            case WSMessageType.ERROR:
                this.callbacks.onError?.(message.data?.message || 'Unknown error');
                break;

            case WSMessageType.PONG:
                // Heartbeat response
                break;

            default:
                console.log('Unknown message type:', message.type);
        }
    }

    private attemptReconnect(): void {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached');
            this.callbacks.onError?.('Failed to reconnect after multiple attempts');
            return;
        }

        this.reconnectAttempts++;
        const delay = this.reconnectDelay * this.reconnectAttempts;

        console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

        setTimeout(() => {
            this.connect();
        }, delay);
    }

    send(message: WSMessage): void {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.warn('WebSocket not connected, cannot send message');
        }
    }

    disconnect(): void {
        console.log('Disconnecting WebSocket');
        this.isIntentionallyClosed = true;
        this.ws?.close();
        this.ws = null;
    }

    isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }
}