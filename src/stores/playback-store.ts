import { create } from "zustand";

export type PlaybackStatus = "idle" | "loading" | "playing" | "error";

interface PlaybackState {
  /** Id of the item currently playing (phrase id, or phrase id + alternative index). */
  currentId: string | null;
  status: PlaybackStatus;
  /** 1-based index of the current repetition. */
  repetition: number;
  totalRepetitions: number;
  error: string | null;
}

export const usePlaybackStore = create<PlaybackState>()(() => ({
  currentId: null,
  status: "idle",
  repetition: 0,
  totalRepetitions: 0,
  error: null,
}));

export function usePlaybackStatus(id: string): PlaybackStatus {
  return usePlaybackStore((state) => (state.currentId === id ? state.status : "idle"));
}
