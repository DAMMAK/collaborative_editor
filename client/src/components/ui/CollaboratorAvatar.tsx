import { Collaborator, usePresenceStore } from '@/stores/presenceStore';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

interface CollaboratorAvatarProps {
    collaborator: Collaborator;
    size?: 'sm' | 'md' | 'lg';
    showTooltip?: boolean;
}

const sizeClasses = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-10 w-10 text-base',
};

export function CollaboratorAvatar({ collaborator, size = 'md', showTooltip = true }: CollaboratorAvatarProps) {
    const initials = collaborator.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const avatar = (
        <div
            className={`
                ${sizeClasses[size]}
                rounded-full flex items-center justify-center font-semibold
                ring-2 ring-background shadow-lg
                transition-transform duration-200 hover:scale-110
            `}
            style={{ backgroundColor: collaborator.color }}
        >
            {collaborator.avatar ? (
                <img
                    src={collaborator.avatar}
                    alt={collaborator.name}
                    className="h-full w-full rounded-full object-cover"
                />
            ) : (
                <span className="text-white">{initials}</span>
            )}
            {collaborator.isActive && (
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background" />
            )}
        </div>
    );

    if (!showTooltip) return avatar;

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="relative cursor-pointer">{avatar}</div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="bg-card shadow-xl border">
                    <div className="flex items-center gap-2">
                        <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: collaborator.color }}
                        />
                        <span className="font-medium">{collaborator.name}</span>
                        {collaborator.isActive && (
                            <span className="text-xs text-green-500">● Active</span>
                        )}
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

export function CollaboratorsList() {
    const { collaborators, localUser, getActiveCollaborators } = usePresenceStore();
    const activeCollaborators = getActiveCollaborators();

    const displayCount = 5;
    const visibleCollaborators = activeCollaborators.slice(0, displayCount);
    const remainingCount = activeCollaborators.length - displayCount;

    return (
        <div className="flex items-center">
            {/* Local User */}
            {localUser && (
                <div className="relative z-10">
                    <CollaboratorAvatar collaborator={localUser} />
                    <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                        You
                    </div>
                </div>
            )}

            {/* Other Collaborators */}
            <div className="flex -space-x-2 ml-2">
                {visibleCollaborators.map((collaborator) => (
                    <div key={collaborator.id} className="relative z-0 hover:z-10">
                        <CollaboratorAvatar collaborator={collaborator} />
                    </div>
                ))}

                {remainingCount > 0 && (
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold text-secondary-foreground ring-2 ring-background">
                        +{remainingCount}
                    </div>
                )}
            </div>

            {activeCollaborators.length === 0 && !localUser && (
                <span className="text-sm text-muted-foreground">No collaborators</span>
            )}
        </div>
    );
}
