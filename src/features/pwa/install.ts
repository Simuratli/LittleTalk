"use client";

import { useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    /** Captured by the inline head script, which runs before React hydrates. */
    __ltInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export const INSTALLABLE_EVENT = "lt:installable";

/**
 * Inline script (runs in <head>) that captures `beforeinstallprompt` before
 * React loads — Chrome may fire it before hydration.
 */
export const INSTALL_CAPTURE_SCRIPT = `window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__ltInstallPrompt=e;window.dispatchEvent(new Event("${INSTALLABLE_EVENT}"))});window.addEventListener("appinstalled",function(){window.__ltInstallPrompt=null;window.dispatchEvent(new Event("${INSTALLABLE_EVENT}"))});`;

function subscribeInstallable(callback: () => void) {
  window.addEventListener(INSTALLABLE_EVENT, callback);
  return () => window.removeEventListener(INSTALLABLE_EVENT, callback);
}

/** The deferred install prompt, or null if the browser hasn't offered one. */
export function useInstallPrompt(): BeforeInstallPromptEvent | null {
  return useSyncExternalStore(
    subscribeInstallable,
    () => window.__ltInstallPrompt ?? null,
    () => null,
  );
}

export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const event = window.__ltInstallPrompt;
  if (!event) return "unavailable";
  await event.prompt();
  const { outcome } = await event.userChoice;
  window.__ltInstallPrompt = null;
  window.dispatchEvent(new Event(INSTALLABLE_EVENT));
  return outcome;
}

function subscribeDisplayMode(callback: () => void) {
  const query = window.matchMedia("(display-mode: standalone)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** True when running as an installed app. */
export function useIsStandalone(): boolean {
  return useSyncExternalStore(
    subscribeDisplayMode,
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true,
    () => false,
  );
}

export type Platform = "ios" | "android" | "desktop";

const noop = () => () => {};

export function usePlatform(): Platform {
  return useSyncExternalStore(
    noop,
    () => {
      const ua = navigator.userAgent;
      const iPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
      if (/iPad|iPhone|iPod/.test(ua) || iPadOS) return "ios";
      if (/Android/i.test(ua)) return "android";
      return "desktop";
    },
    () => "desktop",
  );
}
