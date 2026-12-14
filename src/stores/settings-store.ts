import { create } from "zustand";
import { persist } from "zustand/middleware";
import { persistentStorage, STORAGE_KEYS } from "@/lib/storage/local-storage";
import type { TranslationLanguage } from "@/types/phrase";

export type ThemePreference = "system" | "light" | "dark";

export const SPEED_OPTIONS = [0.7, 0.8, 0.9, 1, 1.1] as const;
export const REPEAT_OPTIONS = [1, 2, 3] as const;
export const DEFAULT_RATE = 0.9;

export interface SettingsState {
  translationLanguage: TranslationLanguage;
  /** `voiceURI` of the preferred speech voice, or null for automatic selection. */
  voiceId: string | null;
  /** Prefer natural AI-voice recordings over the device's built-in voice. */
  naturalVoice: boolean;
  rate: number;
  repeat: number;
  showTranslations: boolean;
  theme: ThemePreference;
  setTranslationLanguage: (language: TranslationLanguage) => void;
  setVoiceId: (voiceId: string | null) => void;
  setNaturalVoice: (naturalVoice: boolean) => void;
  setRate: (rate: number) => void;
  setRepeat: (repeat: number) => void;
  setShowTranslations: (show: boolean) => void;
  setTheme: (theme: ThemePreference) => void;
  reset: () => void;
}

const defaults = {
  translationLanguage: "az" as TranslationLanguage,
  voiceId: null,
  naturalVoice: true,
  rate: DEFAULT_RATE,
  repeat: 1,
  showTranslations: true,
  theme: "system" as ThemePreference,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setTranslationLanguage: (translationLanguage) => set({ translationLanguage }),
      setVoiceId: (voiceId) => set({ voiceId }),
      setNaturalVoice: (naturalVoice) => set({ naturalVoice }),
      setRate: (rate) => set({ rate: Math.min(1.5, Math.max(0.5, rate)) }),
      setRepeat: (repeat) => set({ repeat: Math.min(5, Math.max(1, Math.round(repeat))) }),
      setShowTranslations: (showTranslations) => set({ showTranslations }),
      setTheme: (theme) => set({ theme }),
      reset: () => set(defaults),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: persistentStorage,
      version: 2,
      migrate: (persisted) => ({ naturalVoice: true, ...(persisted as object) }) as SettingsState,
      partialize: ({ translationLanguage, voiceId, naturalVoice, rate, repeat, showTranslations, theme }) => ({
        translationLanguage,
        voiceId,
        naturalVoice,
        rate,
        repeat,
        showTranslations,
        theme,
      }),
    },
  ),
);
