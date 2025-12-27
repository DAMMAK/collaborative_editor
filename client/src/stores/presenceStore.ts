import { create } from 'zustand';

export interface Collaborator {
    id: string;
    name: string;
    color: string;
    avatar?: string;
    cursorPosition?: { from: number; to: number };
    lastActive: Date;
    isActive: boolean;
}

interface PresenceState {
    collaborators: Map<string, Collaborator>;
    localUser: Collaborator | null;

    setLocalUser: (user: Collaborator) => void;
    addCollaborator: (collaborator: Collaborator) => void;
    updateCollaborator: (id: string, updates: Partial<Collaborator>) => void;
    removeCollaborator: (id: string) => void;
    updateCursorPosition: (id: string, position: { from: number; to: number }) => void;
    getActiveCollaborators: () => Collaborator[];
}

// Generate a random color for collaborators
const COLLABORATOR_COLORS = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#BB8FCE', '#85C1E9', '#F8B500', '#FF69B4',
];

export const getRandomColor = (): string => {
    return COLLABORATOR_COLORS[Math.floor(Math.random() * COLLABORATOR_COLORS.length)];
};

// Generate a random name for anonymous users
const ANIMAL_NAMES = [
    'Anonymous Fox', 'Anonymous Bear', 'Anonymous Wolf', 'Anonymous Eagle',
    'Anonymous Owl', 'Anonymous Panda', 'Anonymous Tiger', 'Anonymous Lion',
    'Anonymous Dolphin', 'Anonymous Phoenix', 'Anonymous Dragon', 'Anonymous Hawk',
];

export const getRandomName = (): string => {
    return ANIMAL_NAMES[Math.floor(Math.random() * ANIMAL_NAMES.length)];
};

export const usePresenceStore = create<PresenceState>((set, get) => ({
    collaborators: new Map(),
    localUser: null,

    setLocalUser: (user) => set({ localUser: user }),

    addCollaborator: (collaborator) => {
        set((state) => {
            const newCollaborators = new Map(state.collaborators);
            newCollaborators.set(collaborator.id, collaborator);
            return { collaborators: newCollaborators };
        });
    },

    updateCollaborator: (id, updates) => {
        set((state) => {
            const newCollaborators = new Map(state.collaborators);
            const existing = newCollaborators.get(id);
            if (existing) {
                newCollaborators.set(id, { ...existing, ...updates, lastActive: new Date() });
            }
            return { collaborators: newCollaborators };
        });
    },

    removeCollaborator: (id) => {
        set((state) => {
            const newCollaborators = new Map(state.collaborators);
            newCollaborators.delete(id);
            return { collaborators: newCollaborators };
        });
    },

    updateCursorPosition: (id, position) => {
        set((state) => {
            const newCollaborators = new Map(state.collaborators);
            const existing = newCollaborators.get(id);
            if (existing) {
                newCollaborators.set(id, {
                    ...existing,
                    cursorPosition: position,
                    lastActive: new Date(),
                    isActive: true
                });
            }
            return { collaborators: newCollaborators };
        });
    },

    getActiveCollaborators: () => {
        const { collaborators } = get();
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        return Array.from(collaborators.values()).filter(
            c => c.isActive && c.lastActive > fiveMinutesAgo
        );
    },
}));
