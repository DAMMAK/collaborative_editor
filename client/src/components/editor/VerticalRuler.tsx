/**
 * VerticalRuler component
 *
 * Displays a vertical ruler on the left side of the editor
 */
export function VerticalRuler() {
    return (
        <div className="w-8 bg-white border-r border-gray-200 flex-shrink-0 relative">
            <div className="absolute top-0 bottom-0 left-0 right-0 flex flex-col">
                {[...Array(50)].map((_, i) => (
                    <div key={i} className="flex-1 relative flex items-center">
                        {i % 5 === 0 ? (
                            <>
                                <div className="absolute right-0 top-0 h-px w-2 bg-gray-400"></div>
                                <span className="absolute right-2 top-0 text-[8px] text-gray-500 -translate-y-1/2">
                                    {i}
                                </span>
                            </>
                        ) : (
                            <div className="absolute right-0 top-0 h-px w-1 bg-gray-300"></div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}