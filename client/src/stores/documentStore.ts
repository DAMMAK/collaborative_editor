import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Document {
    id: string;
    title: string;
    createdAt: Date;
    updatedAt: Date;
    isStarred: boolean;
}

interface DocumentState {
    currentDocumentId: string | null;
    documents: Document[];
    recentDocuments: string[];
    viewMode: 'comfortable' | 'compact';
    autoSave: boolean;
    showWordCount: boolean;

    setCurrentDocument: (id: string) => void;
    addDocument: (doc: Document) => void;
    updateDocument: (id: string, updates: Partial<Document>) => void;
    deleteDocument: (id: string) => void;
    toggleStar: (id: string) => void;
    setViewMode: (mode: 'comfortable' | 'compact') => void;
    setAutoSave: (enabled: boolean) => void;
    setShowWordCount: (show: boolean) => void;
}

export const useDocumentStore = create<DocumentState>()(
    persist(
        (set, get) => ({
            currentDocumentId: null,
            documents: [],
            recentDocuments: [],
            viewMode: 'comfortable',
            autoSave: true,
            showWordCount: true,

            setCurrentDocument: (id) => {
                const { recentDocuments } = get();
                const updated = [id, ...recentDocuments.filter(d => d !== id)].slice(0, 10);
                set({ currentDocumentId: id, recentDocuments: updated });
            },

            addDocument: (doc) => {
                set((state) => ({ documents: [...state.documents, doc] }));
            },

            updateDocument: (id, updates) => {
                set((state) => ({
                    documents: state.documents.map(d =>
                        d.id === id ? { ...d, ...updates, updatedAt: new Date() } : d
                    ),
                }));
            },

            deleteDocument: (id) => {
                set((state) => ({
                    documents: state.documents.filter(d => d.id !== id),
                    recentDocuments: state.recentDocuments.filter(d => d !== id),
                    currentDocumentId: state.currentDocumentId === id ? null : state.currentDocumentId,
                }));
            },

            toggleStar: (id) => {
                set((state) => ({
                    documents: state.documents.map(d =>
                        d.id === id ? { ...d, isStarred: !d.isStarred } : d
                    ),
                }));
            },

            setViewMode: (mode) => set({ viewMode: mode }),
            setAutoSave: (enabled) => set({ autoSave: enabled }),
            setShowWordCount: (show) => set({ showWordCount: show }),
        }),
        {
            name: 'collaborative-editor-documents',
        }
    )
);
