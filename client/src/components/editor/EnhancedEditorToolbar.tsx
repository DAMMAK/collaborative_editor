import { Editor } from '@tiptap/react';
import { useState, useCallback } from 'react';
import {
    List,
    ListOrdered,
    Bold,
    Italic,
    Circle,
    Wifi,
    WifiOff,
    Undo,
    Redo,
    Strikethrough,
    Code,
    Quote,
    Minus,
    Link2,
    Image,
    CheckSquare,
    Highlighter,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    Table,
    Download,
    MoreHorizontal,
    Underline,
    FileText,
    FileCode,
    Printer,
    ChevronDown,
    Type,
    Plus,
    Minus as MinusIcon,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import { CollaboratorsList } from '@/components/ui/CollaboratorAvatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

interface EditorToolbarProps {
    editor: Editor;
    isConnected: boolean;
    version: number;
    clientID: string;
}

const ToolbarButton = ({
    icon: Icon,
    active,
    onClick,
    title,
    disabled,
    className = '',
}: {
    icon: React.ElementType;
    active?: boolean;
    onClick: () => void;
    title: string;
    disabled?: boolean;
    className?: string;
}) => (
    <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => {
            e.preventDefault();
            onClick();
        }}
        className={`
            h-7 w-7 flex items-center justify-center rounded
            transition-all duration-150
            ${active
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }
            ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
            ${className}
        `}
        title={title}
    >
        <Icon className="h-4 w-4" />
    </button>
);

const ToolbarDivider = () => (
    <div className="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1" />
);

const HIGHLIGHT_COLORS = [
    { name: 'Yellow', color: '#fef08a' },
    { name: 'Green', color: '#bbf7d0' },
    { name: 'Blue', color: '#bfdbfe' },
    { name: 'Pink', color: '#fbcfe8' },
    { name: 'Orange', color: '#fed7aa' },
    { name: 'Purple', color: '#e9d5ff' },
];

const FONT_SIZES = [
    { label: '10', value: '10px' },
    { label: '11', value: '11px' },
    { label: '12', value: '12px' },
    { label: '14', value: '14px' },
    { label: '16', value: '16px' },
    { label: '18', value: '18px' },
    { label: '24', value: '24px' },
    { label: '36', value: '36px' },
];

const HEADING_OPTIONS = [
    { label: 'Normal text', level: 0 },
    { label: 'Heading 1', level: 1 },
    { label: 'Heading 2', level: 2 },
    { label: 'Heading 3', level: 3 },
    { label: 'Heading 4', level: 4 },
    { label: 'Heading 5', level: 5 },
    { label: 'Heading 6', level: 6 },
];

export function EnhancedEditorToolbar({ editor, isConnected, version, clientID }: EditorToolbarProps) {
    const [linkUrl, setLinkUrl] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [zoom, setZoom] = useState(100);

    const addLink = useCallback(() => {
        if (linkUrl) {
            editor.chain().focus().setLink({ href: linkUrl }).run();
            setLinkUrl('');
        }
    }, [editor, linkUrl]);

    const addImage = useCallback(() => {
        if (imageUrl) {
            editor.chain().focus().setImage({ src: imageUrl }).run();
            setImageUrl('');
        }
    }, [editor, imageUrl]);

    const exportToHTML = useCallback(() => {
        const content = editor.getHTML();
        const blob = new Blob([content], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.html';
        a.click();
        URL.revokeObjectURL(url);
    }, [editor]);

    const exportToText = useCallback(() => {
        const content = editor.getText();
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.txt';
        a.click();
        URL.revokeObjectURL(url);
    }, [editor]);

    const getCurrentHeading = () => {
        for (let i = 1; i <= 6; i++) {
            if (editor.isActive('heading', { level: i })) {
                return `Heading ${i}`;
            }
        }
        return 'Normal text';
    };

    return (
        <div className="flex flex-col border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#202124]">
            {/* Top Menu Bar - Google Docs style */}
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-gray-100 dark:border-gray-800">
                {/* Left: Logo & Document Title */}
                <div className="flex items-center gap-3">
                    {/* Google Docs-like icon */}
                    <div className="flex items-center justify-center h-10 w-10 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm">
                        <FileText className="h-5 w-5" />
                    </div>

                    <div className="flex flex-col">
                        <input
                            type="text"
                            defaultValue="Untitled document"
                            className="text-lg font-medium bg-transparent border-none focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-800 rounded px-1 -ml-1 text-gray-800 dark:text-gray-100"
                        />
                        {/* Menu items */}
                        <div className="flex items-center gap-1 -ml-1 text-sm">
                            <button className="px-2 py-0.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">File</button>
                            <button className="px-2 py-0.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">Edit</button>
                            <button className="px-2 py-0.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">View</button>
                            <button className="px-2 py-0.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">Insert</button>
                            <button className="px-2 py-0.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">Format</button>
                            <button className="px-2 py-0.5 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">Tools</button>
                        </div>
                    </div>
                </div>

                {/* Right: Status & Users */}
                <div className="flex items-center gap-3">
                    {/* Theme Toggle */}
                    <ThemeToggle />

                    {/* Collaborators */}
                    <CollaboratorsList />

                    {/* Connection Status */}
                    <div className="flex items-center gap-1.5 text-xs">
                        {isConnected ? (
                            <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                <Circle className="h-2 w-2 fill-current animate-pulse" />
                                <Wifi className="h-3.5 w-3.5" />
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                <Circle className="h-2 w-2 fill-current" />
                                <WifiOff className="h-3.5 w-3.5" />
                            </span>
                        )}
                    </div>

                    {/* Share Button */}
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-medium transition-colors shadow-sm">
                        Share
                    </button>
                </div>
            </div>

            {/* Toolbar Row - Google Docs style */}
            <div className="flex items-center gap-0.5 px-3 py-1 overflow-x-auto">
                {/* Undo/Redo */}
                <ToolbarButton
                    onClick={() => editor.chain().focus().undo().run()}
                    icon={Undo}
                    title="Undo (⌘Z)"
                    disabled={!editor.can().undo()}
                />
                <ToolbarButton
                    onClick={() => editor.chain().focus().redo().run()}
                    icon={Redo}
                    title="Redo (⌘⇧Z)"
                    disabled={!editor.can().redo()}
                />

                <ToolbarButton
                    onClick={() => window.print()}
                    icon={Printer}
                    title="Print"
                />

                <ToolbarDivider />

                {/* Zoom control */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setZoom(Math.max(50, zoom - 10))}
                        className="h-7 w-7 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        title="Zoom out"
                    >
                        <MinusIcon className="h-3 w-3" />
                    </button>
                    <span className="text-xs text-gray-600 dark:text-gray-400 min-w-[40px] text-center">{zoom}%</span>
                    <button
                        onClick={() => setZoom(Math.min(200, zoom + 10))}
                        className="h-7 w-7 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        title="Zoom in"
                    >
                        <Plus className="h-3 w-3" />
                    </button>
                </div>

                <ToolbarDivider />

                {/* Styles Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-1 h-7 px-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded min-w-[120px]">
                            <span>{getCurrentHeading()}</span>
                            <ChevronDown className="h-3 w-3 ml-auto" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        {HEADING_OPTIONS.map(({ label, level }) => (
                            <DropdownMenuItem
                                key={level}
                                onClick={() => {
                                    if (level === 0) {
                                        editor.chain().focus().setParagraph().run();
                                    } else {
                                        editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run();
                                    }
                                }}
                                className={level > 0 ? `text-${Math.max(2 - level + 2, 1)}xl font-${level <= 2 ? 'bold' : 'semibold'}` : ''}
                            >
                                {label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                <ToolbarDivider />

                {/* Font Size */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-1 h-7 px-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded border border-gray-300 dark:border-gray-600 min-w-[50px]">
                            <Type className="h-3 w-3" />
                            <span>11</span>
                            <ChevronDown className="h-3 w-3" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        {FONT_SIZES.map(({ label }) => (
                            <DropdownMenuItem key={label}>
                                {label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>

                <ToolbarDivider />

                {/* Text Formatting */}
                <ToolbarButton
                    icon={Bold}
                    active={editor.isActive('bold')}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    title="Bold (⌘B)"
                />
                <ToolbarButton
                    icon={Italic}
                    active={editor.isActive('italic')}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    title="Italic (⌘I)"
                />
                <ToolbarButton
                    icon={Underline}
                    active={editor.isActive('underline')}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    title="Underline (⌘U)"
                />
                <ToolbarButton
                    icon={Strikethrough}
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    active={editor.isActive('strike')}
                    title="Strikethrough"
                />

                {/* Highlight Color */}
                <Popover>
                    <PopoverTrigger asChild>
                        <button
                            className={`
                                h-7 w-7 flex items-center justify-center rounded
                                transition-all duration-150
                                ${editor.isActive('highlight')
                                    ? 'bg-yellow-100 dark:bg-yellow-900/50'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }
                            `}
                            title="Highlight"
                        >
                            <Highlighter className="h-4 w-4" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-2">
                        <div className="grid grid-cols-6 gap-1">
                            {HIGHLIGHT_COLORS.map(({ name, color }) => (
                                <button
                                    key={name}
                                    className="h-6 w-6 rounded border border-gray-300 hover:scale-110 transition-transform"
                                    style={{ backgroundColor: color }}
                                    title={name}
                                    onClick={() => editor.chain().focus().toggleHighlight({ color }).run()}
                                />
                            ))}
                            <button
                                className="h-6 w-6 rounded border border-gray-300 flex items-center justify-center text-xs hover:bg-gray-100"
                                title="Remove highlight"
                                onClick={() => editor.chain().focus().unsetHighlight().run()}
                            >
                                ✕
                            </button>
                        </div>
                    </PopoverContent>
                </Popover>

                <ToolbarDivider />

                {/* Link */}
                <Popover>
                    <PopoverTrigger asChild>
                        <button
                            className={`
                                h-7 w-7 flex items-center justify-center rounded
                                transition-all duration-150
                                ${editor.isActive('link')
                                    ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }
                            `}
                            title="Insert Link (⌘K)"
                        >
                            <Link2 className="h-4 w-4" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80">
                        <div className="space-y-3">
                            <h4 className="font-medium text-sm">Insert Link</h4>
                            <input
                                type="url"
                                placeholder="https://example.com"
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                className="w-full px-3 py-2 rounded border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={addLink}
                                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                                >
                                    Apply
                                </button>
                                {editor.isActive('link') && (
                                    <button
                                        onClick={() => editor.chain().focus().unsetLink().run()}
                                        className="px-3 py-2 bg-red-100 text-red-700 rounded text-sm font-medium hover:bg-red-200 transition-colors"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                {/* Image */}
                <Popover>
                    <PopoverTrigger asChild>
                        <button
                            className="h-7 w-7 flex items-center justify-center rounded transition-all duration-150 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            title="Insert Image"
                        >
                            <Image className="h-4 w-4" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80">
                        <div className="space-y-3">
                            <h4 className="font-medium text-sm">Insert Image</h4>
                            <input
                                type="url"
                                placeholder="https://example.com/image.jpg"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                className="w-full px-3 py-2 rounded border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                onClick={addImage}
                                className="w-full px-3 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                            >
                                Insert Image
                            </button>
                        </div>
                    </PopoverContent>
                </Popover>

                <ToolbarDivider />

                {/* Text Alignment */}
                <ToolbarButton
                    onClick={() => editor.chain().focus().setTextAlign('left').run()}
                    active={editor.isActive({ textAlign: 'left' })}
                    icon={AlignLeft}
                    title="Align Left"
                />
                <ToolbarButton
                    onClick={() => editor.chain().focus().setTextAlign('center').run()}
                    active={editor.isActive({ textAlign: 'center' })}
                    icon={AlignCenter}
                    title="Align Center"
                />
                <ToolbarButton
                    onClick={() => editor.chain().focus().setTextAlign('right').run()}
                    active={editor.isActive({ textAlign: 'right' })}
                    icon={AlignRight}
                    title="Align Right"
                />
                <ToolbarButton
                    onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                    active={editor.isActive({ textAlign: 'justify' })}
                    icon={AlignJustify}
                    title="Justify"
                />

                <ToolbarDivider />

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
                <ToolbarButton
                    icon={CheckSquare}
                    active={editor.isActive('taskList')}
                    onClick={() => editor.chain().focus().toggleTaskList().run()}
                    title="Checklist"
                />

                <ToolbarDivider />

                {/* Block Elements */}
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    active={editor.isActive('blockquote')}
                    icon={Quote}
                    title="Quote"
                />
                <ToolbarButton
                    onClick={() => editor.chain().focus().toggleCode().run()}
                    active={editor.isActive('code')}
                    icon={Code}
                    title="Code"
                />
                <ToolbarButton
                    onClick={() => editor.chain().focus().setHorizontalRule().run()}
                    icon={Minus}
                    title="Horizontal line"
                />

                {/* Table */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="h-7 w-7 flex items-center justify-center rounded transition-all duration-150 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            title="Table"
                        >
                            <Table className="h-4 w-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
                            Insert Table (3×3)
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => editor.chain().focus().insertTable({ rows: 4, cols: 4, withHeaderRow: true }).run()}>
                            Insert Table (4×4)
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => editor.chain().focus().addColumnAfter().run()}>
                            Add Column After
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => editor.chain().focus().addRowAfter().run()}>
                            Add Row After
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => editor.chain().focus().deleteColumn().run()}>
                            Delete Column
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => editor.chain().focus().deleteRow().run()}>
                            Delete Row
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => editor.chain().focus().deleteTable().run()}>
                            Delete Table
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* More Options */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            className="h-7 w-7 flex items-center justify-center rounded transition-all duration-150 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            title="More options"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>
                                <Download className="h-4 w-4 mr-2" />
                                Download
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                <DropdownMenuItem onClick={exportToHTML}>
                                    <FileCode className="h-4 w-4 mr-2" />
                                    Web Page (.html)
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={exportToText}>
                                    <FileText className="h-4 w-4 mr-2" />
                                    Plain Text (.txt)
                                </DropdownMenuItem>
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                    </DropdownMenuContent>
                </DropdownMenu>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Version indicator */}
                <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                    v{version}
                </span>
            </div>
        </div>
    );
}
