
/**
 * EditorRuler component
 *
 * Displays a ruler with measurements below the toolbar
 */
export function EditorRuler() {
    return (
        <div className="bg-white border-b border-gray-200 px-4 h-6 flex items-center relative">
            <div className="absolute left-0 right-0 h-full flex items-end">
                {[...Array(100)].map((_, i) => (
                    <div key={i} className="flex-1 relative">
                        {i % 5 === 0 ? (
                            <>
                                <div className="absolute bottom-0 left-0 w-px h-2 bg-gray-400"></div>
                                <span className="absolute bottom-2 left-0 text-[8px] text-gray-500 -translate-x-1/2">
                                    {i}
                                </span>
                            </>
                        ) : (
                            <div className="absolute bottom-0 left-0 w-px h-1 bg-gray-300"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}