"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { applyAppearance } from "@/features/settings/appearance";
import { getAudioEngine } from "@/lib/audio/audio-engine";
import { useSettingsStore } from "@/stores/settings-store";

/** Keeps <html> in sync with theme / translation preferences. */
function useAppearanceSync() {
  const theme = useSettingsStore((state) => state.theme);
  const showTranslations = useSettingsStore((state) => state.showTranslations);

  useEffect(() => {
    applyAppearance(theme, showTranslations);
    if (theme !== "system") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyAppearance(theme, showTranslations);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [theme, showTranslations]);
}

/** Registers the service worker in production and surfaces update / offline-ready notices. */
function useServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;

    const onControllerChange = () => {
      // Only reload when an *updated* worker takes over, not on first install.
      if (!hadController || reloading) return;
      reloading = true;
      window.location.reload();
    };

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "OFFLINE_READY") {
        toast.success("LittleTalk is ready to use offline", {
          id: "offline-ready",
          description: "All phrases are saved on this device.",
        });
      }
    };

    const promptUpdate = (worker: ServiceWorker) => {
      toast("A new version of LittleTalk is ready", {
        id: "sw-update",
        duration: Infinity,
        action: { label: "Refresh", onClick: () => worker.postMessage({ type: "SKIP_WAITING" }) },
      });
    };

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    navigator.serviceWorker.addEventListener("message", onMessage);

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) promptUpdate(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) promptUpdate(worker);
          });
        });
      })
      .catch(() => {
        // Offline support is a progressive enhancement; the app works without it.
      });

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      navigator.serviceWorker.removeEventListener("message", onMessage);
    };
  }, []);
}

/** Stop any speech when the page is hidden (tab switch, app backgrounded). */
function useStopAudioWhenHidden() {
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") getAudioEngine().stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
}

export function AppEffects() {
  useAppearanceSync();
  useServiceWorker();
  useStopAudioWhenHidden();
  return null;
}
