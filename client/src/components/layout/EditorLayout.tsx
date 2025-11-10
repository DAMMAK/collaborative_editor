import { CollaborativeEditor } from '../editor/CollaborativeEditor';
import { FileEdit } from 'lucide-react';

/**
 * EditorLayout component
 *
 * Main layout wrapper for the application
 * Provides header and overall structure
 */
export function EditorLayout() {
    return (
        <div className="h-screen flex flex-col bg-background">
            {/* Header */}
            <header className="border-b bg-card">
                <div className="px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div
                            className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary text-primary-foreground">
                            <FileEdit className="h-5 w-5"/>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">
                                Collaborative Editor
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Real-time collaborative editing with ProseMirror
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden">
                <CollaborativeEditor/>
            </main>


        </div>
    );
}