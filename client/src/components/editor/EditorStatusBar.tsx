import { Editor } from '@tiptap/react';
import { WordCounter } from './WordCounter';
import {Footer} from "@/components/ui/footer.tsx";

interface EditorStatusBarProps {
    editor: Editor;
}

/**
 * EditorStatusBar component
 *
 * Displays the status bar at the bottom with word count
 */
export function EditorStatusBar({ editor }: EditorStatusBarProps) {
    return (
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-2 flex items-center justify-between text-sm text-gray-600">
            {/* Left side - Footer */}
            <div>
                <Footer />
            </div>

            {/* Right side - Word counter */}
            <div>
                <WordCounter editor={editor} />
            </div>
        </div>
    );
}