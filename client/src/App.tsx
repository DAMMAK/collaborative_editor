import { EnhancedEditorLayout } from './components/layout/EnhancedEditorLayout';
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { useEffect } from 'react';
import { useThemeStore } from './stores/themeStore';

function App() {
    const { resolvedTheme } = useThemeStore();

    // Apply theme on initial load
    useEffect(() => {
        if (resolvedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [resolvedTheme]);

    return (
        <ErrorBoundary>
            <EnhancedEditorLayout />
        </ErrorBoundary>
    );
}

export default App;