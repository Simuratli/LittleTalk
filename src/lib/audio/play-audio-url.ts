import { AudioPlaybackError } from "./types";

let current: HTMLAudioElement | null = null;

export function stopAudioUrl() {
  current?.pause();
  current = null;
}

/** Plays an audio file; resolves when it ends or is aborted. */
export function playAudioUrl(
  src: string,
  { rate, onStart, signal }: { rate: number; onStart?: () => void; signal: AbortSignal },
): Promise<void> {
  stopAudioUrl();
  const audio = new Audio(src);
  current = audio;
  audio.preload = "auto";
  audio.playbackRate = rate;
  audio.preservesPitch = true;

  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      audio.onended = null;
      audio.onerror = null;
      audio.onplaying = null;
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      audio.pause();
      cleanup();
      resolve();
    };
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
    audio.onplaying = () => onStart?.();
    audio.onended = () => {
      cleanup();
      resolve();
    };
    audio.onerror = () => {
      cleanup();
      reject(new AudioPlaybackError("playback-failed", "We couldn’t load this recording."));
    };
    audio.play().catch((error: unknown) => {
      cleanup();
      if (signal.aborted) return resolve();
      const blocked = error instanceof DOMException && error.name === "NotAllowedError";
      reject(
        new AudioPlaybackError(
          blocked ? "not-allowed" : "playback-failed",
          blocked ? "Your browser blocked audio. Tap play again." : "We couldn’t play this recording.",
        ),
      );
    });
  });
}
