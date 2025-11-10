import { Circle } from 'lucide-react';

interface ErrorBannerProps {
    error: string;
}

/**
 * ErrorBanner component
 *
 * Displays error messages when collaboration fails
 */
export function ErrorBanner({ error }: ErrorBannerProps) {
    return (
        <div className="bg-red-50 text-red-700 px-6 py-2 text-sm border-b border-red-200 flex items-center gap-2">
            <Circle className="h-3 w-3 fill-red-500 text-red-500" />
            <span>{error}</span>
        </div>
    );
}