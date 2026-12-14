"use client";

import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { getAudioEngine } from "@/lib/audio/audio-engine";
import type { AudioVoice } from "@/lib/audio/types";
import { useLibraryStore } from "@/stores/library-store";
import { usePlaybackStore } from "@/stores/playback-store";
import { useSettingsStore } from "@/stores/settings-store";

export interface PlayableItem {
  /** UI id; defaults to the phrase id. */
  id?: string;
  phraseId: string;
  text: string;
  /** Override settings (e.g. a quick "slow" replay). */
  rate?: number;
  repeat?: number;
}

export function useAudioPlayer() {
  const recordPlay = useLibraryStore((state) => state.recordPlay);

  const toggle = useCallback(
    async (item: PlayableItem) => {
      const id = item.id ?? item.phraseId;
      const { currentId, status } = usePlaybackStore.getState();
      const isStopping = currentId === id && (status === "playing" || status === "loading");
      if (!isStopping) recordPlay(item.phraseId);

      const settings = useSettingsStore.getState();
      const result = await getAudioEngine().toggle({
        id,
        phraseId: item.phraseId,
        text: item.text,
        rate: item.rate ?? settings.rate,
        repeat: item.repeat ?? settings.repeat,
        voiceId: settings.voiceId,
        useRecordings: settings.naturalVoice,
      });
      if (result.status === "error" && result.error) {
        toast.error(result.error.message, { id: "audio-error" });
      }
    },
    [recordPlay],
  );

  const stop = useCallback(() => getAudioEngine().stop(), []);

  return { toggle, stop };
}

const noopSubscribe = () => () => {};
const emptyVoices: AudioVoice[] = [];

/** English voices available on this device, best first. Empty during SSR. */
export function useVoices(): AudioVoice[] {
  const provider = typeof window === "undefined" ? undefined : getAudioEngine().webSpeech;
  return useSyncExternalStore(
    provider?.subscribe ?? noopSubscribe,
    provider?.getVoices ?? (() => emptyVoices),
    () => emptyVoices,
  );
}

export function useSpeechSupported(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => getAudioEngine().isSupported(),
    () => true,
  );
}
