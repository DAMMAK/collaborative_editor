/**
 * Represents a ProseMirror step as sent from the client
 * Steps are the atomic operations that transform the document
 */
export interface Step {
    stepType: string;
    from?: number;
    to?: number;
    slice?: unknown;
    mark?: unknown;
    [key: string]: unknown;
}

/**
 * A step with its client metadata
 * clientID helps identify which client made the change
 */
export interface StepData {
    step: Step;
    clientID: string;
}

/**
 * The complete step record stored in the database
 * Includes version number for operational transform ordering
 */
export interface StoredStep {
    id?: number;
    document_id: string;
    version: number;
    step: Step;
    client_id: string;
    created_at?: Date;
}

/**
 * Request payload when client sends new steps
 */
export interface PushStepsRequest {
    version: number;
    clientID: string;
    steps: Step[];
}

/**
 * Response when steps are successfully pushed
 */
export interface PushStepsResponse {
    version: number;
}

/**
 * Request to get steps from a specific version
 */
export interface GetStepsRequest {
    version: number;
}

/**
 * Response containing steps since requested version
 */
export interface GetStepsResponse {
    version: number;
    steps: StepData[];
    clientIDs: string[];
}

/**
 * Document metadata from database
 */
export interface Document {
    id: string;
    title: string;
    current_version: number;
    created_at: Date;
    updated_at: Date;
}

/**
 * WebSocket message types
 */
export enum WSMessageType {
    CONNECTED = 'connected',
    NEW_STEPS = 'new_steps',
    VERSION_UPDATE = 'version_update',
    ERROR = 'error',
    PING = 'ping',
    PONG = 'pong',
}

/**
 * WebSocket message structure
 */
export interface WSMessage {
    type: WSMessageType;
    data?: unknown;
}

/**
 * WebSocket new steps notification
 */
export interface WSNewStepsMessage {
    type: WSMessageType.NEW_STEPS;
    data: {
        version: number;
        steps: StepData[];
    };
}

/**
 * WebSocket version update notification
 */
export interface WSVersionUpdateMessage {
    type: WSMessageType.VERSION_UPDATE;
    data: {
        version: number;
    };
}

/**
 * WebSocket connected message
 */
export interface WSConnectedMessage {
    type: WSMessageType.CONNECTED;
    data: {
        clientId: string;
        version: number;
    };
}

/**
 * WebSocket error message
 */
export interface WSErrorMessage {
    type: WSMessageType.ERROR;
    data: {
        message: string;
    };
}