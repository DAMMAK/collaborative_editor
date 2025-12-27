
/**
 * EditorRuler component
 *
 * Displays a ruler with measurements below the toolbar
 * Supports dark mode
 */
export function EditorRuler() {
    return (
        <div className="bg-card border-b border-border px-4 h-6 flex items-center relative transition-colors duration-300">
            <div className="absolute left-0 right-0 h-full flex items-end">
                {[...Array(100)].map((_, i) => (
                    <div key={i} className="flex-1 relative">
                        {i % 5 === 0 ? (
                            <>
                                <div className="absolute bottom-0 left-0 w-px h-2 bg-muted-foreground/40"></div>
                                <span className="absolute bottom-2 left-0 text-[8px] text-muted-foreground -translate-x-1/2">
                                    {i}
                                </span>
                            </>
                        ) : (
                            <div className="absolute bottom-0 left-0 w-px h-1 bg-muted-foreground/20"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}