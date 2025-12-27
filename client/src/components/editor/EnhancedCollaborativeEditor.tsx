import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import Underline from '@tiptap/extension-underline';
import { useEffect, useRef, useState } from 'react';
import { CollaborationManager } from '@/lib/collaboration';
import { getOrCreateClientId } from '@/lib/utils';
import { Step } from '@tiptap/pm/transform';
import type { Step as ApiStep } from '@/lib/api';
import { EnhancedEditorToolbar } from './EnhancedEditorToolbar';
import { EnhancedEditorStatusBar } from './EnhancedEditorStatusBar';
import { ErrorBanner } from './ErrorBanner';
import { usePresenceStore, getRandomColor, getRandomName } from '@/stores/presenceStore';
import './editor.css';

/**
 * Enhanced CollaborativeEditor with Google Docs-like layout
 */
export function EnhancedCollaborativeEditor() {
    const clientID = useRef(getOrCreateClientId());
    const collaborationManager = useRef<CollaborationManager | null>(null);
    const [version, setVersion] = useState(0);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isInitialized = useRef(false);
    const { setLocalUser } = usePresenceStore();

    // Initialize local user
    useEffect(() => {
        setLocalUser({
            id: clientID.current,
            name: getRandomName(),
            color: getRandomColor(),
            lastActive: new Date(),
            isActive: true,
        });
    }, [setLocalUser]);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3, 4, 5, 6],
                },
                bulletList: {
                    keepMarks: true,
                    keepAttributes: false,
                },
                orderedList: {
                    keepMarks: true,
                    keepAttributes: false,
                },
                history: {
                    depth: 100,
                },
            }),
            // Image Support
            Image.configure({
                inline: false,
                allowBase64: true,
                HTMLAttributes: {
                    class: 'rounded-lg shadow-lg max-w-full h-auto mx-auto my-4',
                },
            }),
            // Link Support
            Link.configure({
                openOnClick: true,
                autolink: true,
                HTMLAttributes: {
                    class: 'text-blue-600 underline decoration-blue-400/50 hover:decoration-blue-600 transition-colors',
                },
            }),
            // Table Support
            Table.configure({
                resizable: true,
                HTMLAttributes: {
                    class: 'border-collapse table-auto w-full my-4',
                },
            }),
            TableRow,
            TableHeader.configure({
                HTMLAttributes: {
                    class: 'bg-gray-100 dark:bg-gray-800 font-semibold text-left p-3 border border-gray-300 dark:border-gray-600',
                },
            }),
            TableCell.configure({
                HTMLAttributes: {
                    class: 'p-3 border border-gray-300 dark:border-gray-600',
                },
            }),
            // Task List Support
            TaskList.configure({
                HTMLAttributes: {
                    class: 'not-prose pl-0 space-y-1',
                },
            }),
            TaskItem.configure({
                nested: true,
                HTMLAttributes: {
                    class: 'flex items-start gap-2',
                },
            }),
            // Highlight
            Highlight.configure({
                multicolor: true,
            }),
            // Text Alignment
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            // Placeholder
            Placeholder.configure({
                placeholder: 'Type something...',
                emptyEditorClass: 'is-editor-empty',
            }),
            // Character Count
            CharacterCount.configure({
                limit: null,
            }),
            // Underline
            Underline,
        ],
        content: '',
        editorProps: {
            attributes: {
                class: 'focus:outline-none min-h-full prose prose-lg dark:prose-invert max-w-none text-left leading-relaxed',
            },
        },
        onCreate: ({ editor }) => {
            console.log('Enhanced Editor created');
            console.log('Extensions:', editor.extensionManager.extensions.map(e => e.name).join(', '));
        },
    });

    // Expose editor for debugging
    useEffect(() => {
        if (editor && typeof window !== 'undefined') {
            (window as any).__editor__ = editor;
            console.log('Editor available as window.__editor__');
        }
    }, [editor]);

    // Initialize collaboration on mount
    useEffect(() => {
        if (!editor || isInitialized.current) return;

        isInitialized.current = true;
        console.log('Initializing collaboration for client:', clientID.current);

        const manager = new CollaborationManager(clientID.current, {
            onNewSteps: (steps: ApiStep[], clientIDs: string[], isInitial: boolean) => {
                console.log(`Received ${steps.length} steps (initial: ${isInitial})`);

                if (!editor || editor.isDestroyed) {
                    console.log('Editor not available');
                    return;
                }

                try {
                    const { state, view } = editor;
                    let tr = state.tr;
                    let hasChanges = false;

                    steps.forEach((stepJson, index) => {
                        const stepClientId = clientIDs[index];

                        if (!isInitial && stepClientId === clientID.current) {
                            console.log('Skipping own step (real-time update)');
                            return;
                        }

                        try {
                            const step = Step.fromJSON(state.schema, stepJson);
                            const result = tr.maybeStep(step);

                            if (result.failed) {
                                console.warn('Step failed:', result.failed);
                            } else {
                                hasChanges = true;
                            }
                        } catch (err) {
                            console.error('Failed to apply step:', err, stepJson);
                        }
                    });

                    if (hasChanges) {
                        tr.setMeta('isRemote', true);
                        view.dispatch(tr);
                        console.log(`Applied ${steps.length} steps to editor`);
                    }
                } catch (err) {
                    console.error('Error applying steps:', err);
                }
            },
            onVersionUpdate: (newVersion: number) => {
                console.log('Version updated:', newVersion);
                setVersion(newVersion);
                setError(null);
            },
            onError: (err: Error) => {
                console.error('Collaboration error:', err);
                setError(err.message);
            },
            onConnectionChange: (connected: boolean) => {
                console.log('Connection status:', connected);
                setIsConnected(connected);
            },
        });

        collaborationManager.current = manager;

        manager.initialize().catch(err => {
            console.error('Failed to initialize collaboration:', err);
            setError('Failed to connect to server');
        });

        return () => {
            console.log('Cleaning up collaboration');
            isInitialized.current = false;
            manager.destroy();
            collaborationManager.current = null;
        };
    }, [editor]);

    // Handle sending local changes
    useEffect(() => {
        if (!editor || !collaborationManager.current) return;

        const handleUpdate = ({ transaction }: any) => {
            if (transaction.getMeta('isRemote')) {
                return;
            }

            if (!transaction.docChanged) {
                return;
            }

            const steps = transaction.steps as Step[];
            if (steps.length > 0) {
                console.log(`Editor update: ${steps.length} step(s)`);
                collaborationManager.current?.sendSteps(steps);
            }
        };

        editor.on('update', handleUpdate);

        return () => {
            editor.off('update', handleUpdate);
        };
    }, [editor]);

    if (!editor) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#f8f9fa] dark:bg-[#1a1a1a]">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-12 w-12 border-3 border-blue-200 border-t-blue-600 mx-auto mb-4" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-base font-medium">Loading editor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full w-full">
            {/* Toolbar - Fixed at top */}
            <EnhancedEditorToolbar
                editor={editor}
                isConnected={isConnected}
                version={version}
                clientID={clientID.current}
            />

            {/* Error Banner */}
            {error && <ErrorBanner error={error} />}

            {/* Main Editor Area - Google Docs style canvas */}
            <div className="flex-1 overflow-auto bg-[#f8f9fa] dark:bg-[#202124]">
                <div className="min-h-full py-6 px-4 md:px-8 lg:px-16">
                    {/* Document "Page" */}
                    <div
                        className="mx-auto bg-white dark:bg-[#1a1a1a] shadow-sm border border-gray-200 dark:border-gray-700"
                        style={{
                            width: '100%',
                            maxWidth: '816px', // Standard letter width (8.5 inches at 96 DPI)
                            minHeight: 'calc(100vh - 180px)', // Full height minus toolbar
                            padding: '72px 96px', // Standard margins (0.75in, 1in)
                        }}
                    >
                        <EditorContent
                            editor={editor}
                            className="text-left prose-headings:text-gray-900 dark:prose-headings:text-gray-100 prose-p:text-gray-800 dark:prose-p:text-gray-200"
                        />
                    </div>
                </div>
            </div>

            {/* Status Bar - Fixed at bottom */}
            <EnhancedEditorStatusBar editor={editor} />
        </div>
    );
}
