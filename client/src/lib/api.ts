/**
 * API Client for collaboration endpoints
 *
 * Handles all HTTP communication with the backend
 * Uses fetch API with proper error handling
 */

const API_BASE_URL = '/api/collab';

export interface Step {
    stepType: string;
    from?: number;
    to?: number;
    [key: string]: unknown;
}

export interface StepData {
    step: Step;
    clientID: string;
}

export interface GetEventsResponse {
    version: number;
    steps: StepData[];
    clientIDs: string[];
}

export interface PushEventsRequest {
    version: number;
    clientID: string;
    steps: Step[];
}

export interface PushEventsResponse {
    version: number;
}

/**
 * Fetches events (steps) from the server since a specific version
 */
export async function getEvents(version: number): Promise<GetEventsResponse> {
    const response = await fetch(`${API_BASE_URL}/events?version=${version}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch events: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Pushes new steps to the server
 *
 * Returns:
 * - { success: true, version } if accepted
 * - { success: false, version } if conflict (need to rebase)
 */
export async function pushEvents(
    version: number,
    clientID: string,
    steps: Step[]
): Promise<{ success: boolean; version: number }> {
    const body: PushEventsRequest = {
        version,
        clientID,
        steps,
    };

    const response = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    const data: PushEventsResponse = await response.json();

    return {
        success: response.status === 200,
        version: data.version,
    };
}