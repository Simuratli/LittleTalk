import { create } from "zustand";
import { persist } from "zustand/middleware";
import { persistentStorage, STORAGE_KEYS } from "@/lib/storage/local-storage";

export interface LibraryEntry {
  id: string;
  /** Unix ms timestamp. */
  at: number;
}

const RECENT_LIMIT = 24;

interface LibraryState {
  favorites: LibraryEntry[];
  recentlyViewed: LibraryEntry[];
  recentlyPlayed: LibraryEntry[];
  playCounts: Record<string, number>;
  toggleFavorite: (id: string) => boolean;
  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  recordView: (id: string) => void;
  recordPlay: (id: string) => void;
  clearRecents: () => void;
  clearFavorites: () => void;
}

function pushRecent(list: LibraryEntry[], id: string): LibraryEntry[] {
  return [{ id, at: Date.now() }, ...list.filter((entry) => entry.id !== id)].slice(0, RECENT_LIMIT);
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recentlyViewed: [],
      recentlyPlayed: [],
      playCounts: {},
      toggleFavorite: (id) => {
        const isFavorite = get().favorites.some((entry) => entry.id === id);
        if (isFavorite) get().removeFavorite(id);
        else get().addFavorite(id);
        return !isFavorite;
      },
      addFavorite: (id) =>
        set((state) =>
          state.favorites.some((entry) => entry.id === id)
            ? state
            : { favorites: [{ id, at: Date.now() }, ...state.favorites] },
        ),
      removeFavorite: (id) =>
        set((state) => ({ favorites: state.favorites.filter((entry) => entry.id !== id) })),
      recordView: (id) =>
        set((state) =>
          state.recentlyViewed[0]?.id === id ? state : { recentlyViewed: pushRecent(state.recentlyViewed, id) },
        ),
      recordPlay: (id) =>
        set((state) => ({
          recentlyPlayed: pushRecent(state.recentlyPlayed, id),
          playCounts: { ...state.playCounts, [id]: (state.playCounts[id] ?? 0) + 1 },
        })),
      clearRecents: () => set({ recentlyViewed: [], recentlyPlayed: [], playCounts: {} }),
      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: STORAGE_KEYS.library,
      storage: persistentStorage,
      version: 1,
      partialize: ({ favorites, recentlyViewed, recentlyPlayed, playCounts }) => ({
        favorites,
        recentlyViewed,
        recentlyPlayed,
        playCounts,
      }),
    },
  ),
);

export function useIsFavorite(id: string): boolean {
  return useLibraryStore((state) => state.favorites.some((entry) => entry.id === id));
}
