"use client";

import { useSyncExternalStore } from "react";

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function subscribe(callback: () => void) {
  // Re-check every minute and when the app comes back to the foreground,
  // so the daily phrase rolls over at local midnight.
  const interval = window.setInterval(callback, 60_000);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", callback);
  };
}

/** Today's local date (stable for the whole day). Only use inside ClientOnly. */
export function useToday(): Date {
  const key = useSyncExternalStore(subscribe, todayKey, () => "1970-1-1");
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}
