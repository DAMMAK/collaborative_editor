import { Editor } from '@tiptap/react';
import { FileText, Clock, Type, Hash, Check, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

interface EnhancedEditorStatusBarProps {
    editor: Editor;
}

export function EnhancedEditorStatusBar({ editor }: EnhancedEditorStatusBarProps) {
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Track auto-save simulation
    useEffect(() => {
        if (!editor) return;

        const handleUpdate = () => {
            setIsSaving(true);
            // Simulate save delay
            setTimeout(() => {
                setIsSaving(false);
                setLastSaved(new Date());
            }, 500);
        };

        editor.on('update', handleUpdate);
        return () => {
            editor.off('update', handleUpdate);
        };
    }, [editor]);

    const characterCount = editor.storage.characterCount?.characters() || 0;
    const wordCount = editor.storage.characterCount?.words() || 0;

    // Calculate reading time (average 200 words per minute)
    const readingTime = Math.ceil(wordCount / 200);

    // Get time since last saved
    const getTimeSince = () => {
        if (!lastSaved) return null;
        const seconds = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
        if (seconds < 60) return 'just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        return `${Math.floor(minutes / 60)}h ago`;
    };

    return (
        <div className="bg-white dark:bg-[#202124] border-t border-gray-200 dark:border-gray-700 px-4 py-1.5">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                {/* Left Side - Word Count */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 hover:text-gray-700 dark:hover:text-gray-300 cursor-default">
                        <Type className="h-3.5 w-3.5" />
                        <span>{wordCount.toLocaleString()} words</span>
                    </div>

                    <div className="flex items-center gap-1.5 hover:text-gray-700 dark:hover:text-gray-300 cursor-default">
                        <Hash className="h-3.5 w-3.5" />
                        <span>{characterCount.toLocaleString()} characters</span>
                    </div>

                    {readingTime > 0 && (
                        <div className="flex items-center gap-1.5 hover:text-gray-700 dark:hover:text-gray-300 cursor-default">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{readingTime} min read</span>
                        </div>
                    )}
                </div>

                {/* Center - Current formatting indicators */}
                <div className="flex items-center gap-1.5">
                    {editor.isActive('heading', { level: 1 }) && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-medium">H1</span>
                    )}
                    {editor.isActive('heading', { level: 2 }) && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-medium">H2</span>
                    )}
                    {editor.isActive('heading', { level: 3 }) && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-medium">H3</span>
                    )}
                    {editor.isActive('bold') && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-bold">B</span>
                    )}
                    {editor.isActive('italic') && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] italic">I</span>
                    )}
                    {editor.isActive('underline') && (
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] underline">U</span>
                    )}
                    {editor.isActive('link') && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px]">Link</span>
                    )}
                </div>

                {/* Right Side - Save Status */}
                <div className="flex items-center gap-1.5">
                    {isSaving ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-gray-400" />
                            <span className="text-gray-400">Saving...</span>
                        </>
                    ) : lastSaved ? (
                        <>
                            <Check className="h-3.5 w-3.5 text-green-500" />
                            <span className="text-gray-500 dark:text-gray-400">
                                All changes saved {getTimeSince()}
                            </span>
                        </>
                    ) : (
                        <>
                            <FileText className="h-3.5 w-3.5" />
                            <span>Ready</span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
