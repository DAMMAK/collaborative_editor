import { EnhancedCollaborativeEditor } from '../editor/EnhancedCollaborativeEditor';

/**
 * EnhancedEditorLayout component
 *
 * Google Docs-style layout - full viewport with minimal chrome
 */
export function EnhancedEditorLayout() {
    return (
        <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#f8f9fa] dark:bg-[#1a1a1a]">
            <EnhancedCollaborativeEditor />
        </div>
    );
}
