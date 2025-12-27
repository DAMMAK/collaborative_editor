/**
 * VerticalRuler component
 *
 * Displays a vertical ruler on the left side of the editor
 * Supports dark mode
 */
export function VerticalRuler() {
    return (
        <div className="w-8 bg-card border-r border-border flex-shrink-0 relative transition-colors duration-300">
            <div className="absolute top-0 bottom-0 left-0 right-0 flex flex-col">
                {[...Array(50)].map((_, i) => (
                    <div key={i} className="flex-1 relative flex items-center">
                        {i % 5 === 0 ? (
                            <>
                                <div className="absolute right-0 top-0 h-px w-2 bg-muted-foreground/40"></div>
                                <span className="absolute right-2 top-0 text-[8px] text-muted-foreground -translate-y-1/2">
                                    {i}
                                </span>
                            </>
                        ) : (
                            <div className="absolute right-0 top-0 h-px w-1 bg-muted-foreground/20"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}