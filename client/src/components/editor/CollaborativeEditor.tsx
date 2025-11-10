import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef, useState } from 'react';
import { CollaborationManager } from '@/lib/collaboration';
import { getOrCreateClientId } from '@/lib/utils';
import { Step } from '@tiptap/pm/transform';
import type { Step as ApiStep } from '@/lib/api';
import { EditorToolbar } from './EditorToolbar';
import { EditorStatusBar } from './EditorStatusBar'
import { EditorRuler } from './EditorRuler';
import { ErrorBanner } from './ErrorBanner';
import './editor.css';
import {VerticalRuler} from "@/components/editor/VerticalRuler.tsx";

/**
 * CollaborativeEditor with WebSocket and persistent client ID
 */
export function CollaborativeEditor() {
    const clientID = useRef(getOrCreateClientId());
    const collaborationManager = useRef<CollaborationManager | null>(null);
    const [version, setVersion] = useState(0);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const isInitialized = useRef(false);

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
        ],
        content: '',
        editorProps: {
            attributes: {
                class: 'focus:outline-none min-h-[500px] prose prose-lg max-w-none text-left',
            },
        },
        onCreate: ({ editor }) => {
            console.log('Editor created');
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
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading editor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-purple-200 via-purple-300 to-purple-400">
            {/* Editor Container */}
            <div className="flex-1 flex items-start justify-center overflow-auto p-8">
                <div className="w-full  bg-white shadow-2xl rounded-lg overflow-hidden">
                    {/* Toolbar */}
                    <EditorToolbar
                        editor={editor}
                        isConnected={isConnected}
                        version={version}
                        clientID={clientID.current}
                    />

                    {/* Ruler */}
                    <EditorRuler />

                    {/* Error Banner */}
                    {error && <ErrorBanner error={error} />}

                    {/* Editor Content with Vertical Ruler */}
                    <div className="bg-white overflow-y-auto flex" style={{ height: 'calc(100vh - 280px)' }}>
                        <VerticalRuler />
                        <div className="flex-1 px-20 py-12">
                            <EditorContent editor={editor} className="text-left" />
                        </div>
                    </div>

                    {/* Status Bar */}
                    <EditorStatusBar editor={editor} />
                </div>
            </div>
        </div>
    );
}