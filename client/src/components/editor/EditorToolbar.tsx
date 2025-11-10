import { Editor } from '@tiptap/react';
import {

    List,
    ListOrdered,
    Bold,
    Italic,

    Circle,
    Wifi,
    WifiOff, Undo, Redo, Strikethrough, Code, Heading1, Heading3, Heading2, Quote, Minus,
} from 'lucide-react';

interface EditorToolbarProps {
    editor: Editor;
    isConnected: boolean;
    version: number;
    clientID: string;
}

const ToolbarButton = ({ icon: Icon, active, onClick, title }: {
    icon: React.ElementType;
    active?: boolean;
    onClick: () => void;
    title: string;
}) => (
    <button
        type="button"
        onMouseDown={(e) => {
            e.preventDefault();
            onClick();
        }}
        className={`h-8 w-8 flex items-center justify-center rounded hover:bg-gray-100 transition-colors ${
            active ? 'bg-gray-200' : ''
        }`}
        title={title}
    >
        <Icon className="h-4 w-4 text-gray-700" />
    </button>
);

const ToolbarDivider = () => (
    <div className="w-px h-6 bg-gray-300 mx-1" />
);

export function EditorToolbar({ editor, isConnected, version, clientID }: EditorToolbarProps) {
    return (
        <div className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-200">
            <div className="flex items-center justify-between px-4 py-2">
                <div className="flex items-center gap-1">
                    {/* Alignment */}
                    <ToolbarButton
                        onClick={() => editor.chain().focus().undo().run()}
                        // disabled={!editor.can().undo()}
                        icon={Undo}
                        title="Undo"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().redo().run()}
                        // disabled={!editor.can().redo()}
                        icon={Redo}
                        title="Redo"
                    />
                    {/* Lists */}
                    <ToolbarButton
                        icon={List}
                        active={editor.isActive('bulletList')}
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        title="Bullet List"
                    />
                    <ToolbarButton
                        icon={ListOrdered}
                        active={editor.isActive('orderedList')}
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        title="Numbered List"
                    />

                    <ToolbarDivider />

                    {/* Formatting */}
                    <ToolbarButton
                        icon={Bold}
                        active={editor.isActive('bold')}
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        title="Bold"
                    />
                    <ToolbarButton
                        icon={Italic}
                        active={editor.isActive('italic')}
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        title="Italic"
                    />
                    <ToolbarButton
                        icon={Strikethrough}
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        active={editor.isActive('strike')}
                        title="Strikethrough"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleCode().run()}
                        active={editor.isActive('code')}
                        icon={Code}
                        title="Code"
                    />

                    <ToolbarDivider />

                    {/* Headings */}

                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                        active={editor.isActive('heading', { level: 1 })}
                        icon={Heading1}
                        title="Heading 1"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        active={editor.isActive('heading', { level: 2 })}
                        icon={Heading2}
                        title="Heading 2"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                        active={editor.isActive('heading', { level: 3 })}
                        icon={Heading3}
                        title="Heading 3"
                    />

                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                        active={editor.isActive('blockquote')}
                        icon={Quote}
                        title="Blockquote"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setHorizontalRule().run()}
                        icon={Minus}
                        title="Horizontal Rule"
                    />

                </div>

                <div className="flex items-center gap-4">
                    {/* Status Info */}
                    <div className="flex items-center gap-3 text-xs text-gray-600">
                        <div className="flex items-center gap-1.5">
                            {isConnected ? (
                                <>
                                    <Circle className="h-2 w-2 fill-green-500 text-green-500" />
                                    <Wifi className="h-3.5 w-3.5 text-green-600" />
                                    <span>Connected</span>
                                </>
                            ) : (
                                <>
                                    <Circle className="h-2 w-2 fill-red-500 text-red-500" />
                                    <WifiOff className="h-3.5 w-3.5 text-red-600" />
                                    <span>Disconnected</span>
                                </>
                            )}
                        </div>
                        <div className="w-px h-3 bg-gray-300" />
                        <span>v{version}</span>
                        <div className="w-px h-3 bg-gray-300" />
                        <span className="font-mono">ID: {clientID.substring(7, 15)}</span>
                    </div>



                </div>
            </div>
        </div>
    );
}