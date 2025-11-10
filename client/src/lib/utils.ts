import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';


/**
 * Combines class names with Tailwind merge
 * Ensures Tailwind classes don't conflict
 */
export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

/**
 * Counts words in text
 *
 * Algorithm:
 * 1. Trim whitespace
 * 2. Split on whitespace boundaries
 * 3. Filter empty strings
 * 4. Count remaining elements
 *
 * Handles edge cases:
 * - Multiple spaces
 * - Leading/trailing whitespace
 * - Empty strings
 * - Punctuation (kept with words)
 */

export function countWords(text: string): number {
    if (!text || text.trim().length === 0) {
        return 0;
    }

    return text
        .trim()
        .split(/\s+/)
        .filter(word => word.length > 0).length;
}
/**
 * Debounces a function call
 * Ensures function is only called after delay has passed since last invocation
 */
export function debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
): (...args: Parameters<T>) => void {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    return function (this: any, ...args: Parameters<T>) {
        if (timeoutId !== null) {
            clearTimeout(timeoutId);
        }

        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

/**
 * Storage key for client ID
 */
const CLIENT_ID_KEY = 'collaborative-editor-client-id';

/**
 * Gets or creates a persistent client ID
 * Stored in localStorage to persist across page refreshes
 */
export function getOrCreateClientId(): string {
    // Try to get existing client ID
    const existingId = localStorage.getItem(CLIENT_ID_KEY);

    if (existingId) {
        console.log('📱 Retrieved existing client ID:', existingId);
        return existingId;
    }

    // Generate new client ID
    const newId = generateClientId();
    localStorage.setItem(CLIENT_ID_KEY, newId);
    console.log('Created new client ID:', newId);

    return newId;
}

/**
 * Generates a unique client ID
 */
export function generateClientId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    return `client-${random}-${timestamp}`;
}

/**
 * Clears the stored client ID (useful for testing)
 */
export function clearClientId(): void {
    localStorage.removeItem(CLIENT_ID_KEY);
    console.log('Cleared client ID');
}