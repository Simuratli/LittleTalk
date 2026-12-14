import { createJSONStorage, type StateStorage } from "zustand/middleware";

/** Namespaced localStorage keys used by LittleTalk. */
export const STORAGE_KEYS = {
  library: "littletalk:library",
  settings: "littletalk:settings",
  installDismissed: "littletalk:install-dismissed",
} as const;

const memoryStore = new Map<string, string>();

/**
 * localStorage with a graceful in-memory fallback (private mode, disabled
 * storage, server rendering). The app keeps working; data just won't persist.
 */
const safeStorage: StateStorage = {
  getItem(name) {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryStore.get(name) ?? null;
    }
  },
  setItem(name, value) {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memoryStore.set(name, value);
    }
  },
  removeItem(name) {
    try {
      window.localStorage.removeItem(name);
    } catch {
      memoryStore.delete(name);
    }
  },
};

export const persistentStorage = createJSONStorage(() => safeStorage);

export function readFlag(key: string): boolean {
  return safeStorage.getItem(key) === "1";
}

export function writeFlag(key: string, value: boolean) {
  if (value) safeStorage.setItem(key, "1");
  else safeStorage.removeItem(key);
}
