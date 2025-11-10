import { EditorLayout } from './components/layout/EditorLayout';
import {ErrorBoundary} from "@/components/layout/ErrorBoundary.tsx";

function App() {
    return (
        <ErrorBoundary>
            <EditorLayout />
        </ErrorBoundary>
    );
}

export default App;