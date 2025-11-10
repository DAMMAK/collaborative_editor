import { Editor } from '@tiptap/react';
import { FileText } from 'lucide-react';
import { countWords } from '@/lib/utils';

interface WordCounterProps {
    editor: Editor;
}

/**
 * WordCounter component
 *
 * Displays live word count for the document
 * Updates whenever editor content changes
 */
export function WordCounter({ editor }: WordCounterProps) {
    const text = editor.getText();
    const wordCount = countWords(text);
    const charCount = text.length;

    return (
        <div className="flex items-center gap-3 text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" />
                <span className="font-medium">{wordCount}</span>
                <span>words</span>
            </div>
            <div className="w-px h-3 bg-gray-300" />
            <div className="flex items-center gap-1.5">
                <span className="font-medium">{charCount}</span>
                <span>characters</span>
            </div>
        </div>
    );
}