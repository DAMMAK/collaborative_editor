import { Step as ProseMirrorStep } from '@tiptap/pm/transform';
import { getEvents, pushEvents, Step } from './api';
import { WebSocketClient } from './websocket';

export interface CollaborationCallbacks {
    onNewSteps: (steps: Step[], clientIDs: string[], isInitial: boolean) => void;
    onVersionUpdate: (version: number) => void;
    onError: (error: Error) => void;
    onConnectionChange: (connected: boolean) => void;
}

export class CollaborationManager {
    private version: number = 0;
    private clientID: string;
    private callbacks: CollaborationCallbacks;
    private wsClient: WebSocketClient | null = null;
    private isSending: boolean = false;
    private pendingSteps: ProseMirrorStep[] = [];
    private sendTimer: ReturnType<typeof setTimeout> | null = null;
    private readonly SEND_DELAY = 500; // ms

    constructor(clientID: string, callbacks: CollaborationCallbacks) {
        this.clientID = clientID;
        this.callbacks = callbacks;

        console.log('CollaborationManager created for client:', clientID);
    }

    async initialize(): Promise<void> {
        try {
            console.log('Initializing collaboration...');

            const response = await getEvents(0);
            this.version = response.version;

            console.log(`Initial version: ${this.version}, steps: ${response.steps.length}`);

            if (response.steps.length > 0) {
                this.callbacks.onNewSteps(
                    response.steps.map(s => s.step),
                    response.steps.map(s => s.clientID),
                    true
                );
            }

            this.callbacks.onVersionUpdate(this.version);
            this.connectWebSocket();

            console.log('Collaboration initialized');
        } catch (error) {
            console.error('Failed to initialize:', error);
            this.callbacks.onError(
                error instanceof Error ? error : new Error('Failed to initialize')
            );
        }
    }

    private connectWebSocket(): void {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.hostname;
        const port = '4000';
        const wsUrl = `${protocol}//${host}:${port}/ws`;

        console.log('Connecting to WebSocket:', wsUrl);

        this.wsClient = new WebSocketClient(wsUrl, {
            onConnected: () => {
                console.log('WebSocket connected');
                this.callbacks.onConnectionChange(true);
            },

            onNewSteps: (data) => {
                console.log('Received new steps via WebSocket:', data.steps.length);

                this.version = data.version;

                this.callbacks.onNewSteps(
                    data.steps.map(s => s.step),
                    data.steps.map(s => s.clientID),
                    false
                );

                this.callbacks.onVersionUpdate(this.version);
            },

            onVersionUpdate: (data) => {
                console.log('Version update via WebSocket:', data.version);
                this.version = data.version;
                this.callbacks.onVersionUpdate(this.version);
            },

            onError: (error) => {
                console.error('WebSocket error:', error);
                this.callbacks.onError(new Error(error));
            },

            onDisconnected: () => {
                console.log('WebSocket disconnected');
                this.callbacks.onConnectionChange(false);
            },
        });

        this.wsClient.connect();
    }

    /**
     * Queue steps for sending
     * Steps are accumulated and sent after SEND_DELAY ms of inactivity
     */
    sendSteps(steps: ProseMirrorStep[]): void {
        if (steps.length === 0) return;

        console.log(`Queueing ${steps.length} step(s). Total pending: ${this.pendingSteps.length + steps.length}`);

        // Add to pending queue
        this.pendingSteps.push(...steps);

        // Clear existing timer
        if (this.sendTimer) {
            clearTimeout(this.sendTimer);
        }

        // Set new timer to send after delay
        this.sendTimer = setTimeout(() => {
            this.sendPendingSteps();
        }, this.SEND_DELAY);
    }

    /**
     * Actually send the pending steps to the server
     */
    private async sendPendingSteps(): Promise<void> {
        // If already sending or no pending steps, skip
        if (this.isSending || this.pendingSteps.length === 0) {
            return;
        }

        this.isSending = true;

        // Take ALL pending steps
        const stepsToSend = [...this.pendingSteps];

        console.log(`Sending ${stepsToSend.length} step(s) at version ${this.version}`);

        try {
            const jsonSteps = stepsToSend.map(step => step.toJSON() as Step);

            const result = await pushEvents(this.version, this.clientID, jsonSteps);

            if (result.success) {
                // Steps accepted - remove sent steps from queue
                this.pendingSteps = this.pendingSteps.slice(stepsToSend.length);
                this.version = result.version;
                this.callbacks.onVersionUpdate(this.version);
                console.log(`Steps accepted, new version: ${this.version}. Remaining pending: ${this.pendingSteps.length}`);

                // If more steps accumulated while we were sending, send them
                if (this.pendingSteps.length > 0) {
                    console.log(`More steps accumulated, sending ${this.pendingSteps.length} more...`);
                    this.isSending = false;
                    this.sendPendingSteps();
                }
            } else {
                // Version conflict - fetch new steps and retry
                console.log(`Version conflict! Client: ${this.version}, Server: ${result.version}`);
                this.version = result.version;

                // Fetch updates first
                await this.fetchNewSteps();

                // Keep ALL pending steps (don't remove any)
                console.log(`Will retry sending ${this.pendingSteps.length} steps after catching up`);

                // Retry immediately
                this.isSending = false;
                this.sendPendingSteps();
            }
        } catch (error) {
            console.error('Failed to send steps:', error);
            this.callbacks.onError(
                error instanceof Error ? error : new Error('Failed to send steps')
            );

            // Keep steps in queue for retry
            console.log(`Keeping ${this.pendingSteps.length} steps in queue for retry`);

            // Retry after 1 second
            setTimeout(() => {
                this.isSending = false;
                this.sendPendingSteps();
            }, 1000);
            return;
        } finally {
            this.isSending = false;
        }
    }

    private async fetchNewSteps(): Promise<void> {
        try {
            const response = await getEvents(this.version);

            if (response.steps.length > 0) {
                console.log(`Fetched ${response.steps.length} new steps`);
                this.version = response.version;
                this.callbacks.onNewSteps(
                    response.steps.map(s => s.step),
                    response.steps.map(s => s.clientID),
                    false
                );
                this.callbacks.onVersionUpdate(this.version);
            }
        } catch (error) {
            console.error('Failed to fetch new steps:', error);
        }
    }

    destroy(): void {
        console.log('Destroying collaboration manager');

        // Clear timer
        if (this.sendTimer) {
            clearTimeout(this.sendTimer);
        }

        // Try to send any pending steps immediately
        if (this.pendingSteps.length > 0) {
            console.log(`Sending ${this.pendingSteps.length} pending steps before destroy...`);
            this.sendPendingSteps();
        }

        this.wsClient?.disconnect();
        this.wsClient = null;
    }

    getVersion(): number {
        return this.version;
    }

    isConnected(): boolean {
        return this.wsClient?.isConnected() || false;
    }
}