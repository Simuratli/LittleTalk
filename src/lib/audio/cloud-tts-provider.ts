import { audioKey } from "./audio-key";
import { playAudioUrl, stopAudioUrl } from "./play-audio-url";
import { AudioPlaybackError, type AudioProvider, type SpeakRequest } from "./types";

const URL_CACHE_KEY = "littletalk:tts-urls";

/**
 * Natural AI voice generated on demand by the server (/api/tts → Gemini TTS).
 * The server stores every recording once (Vercel Blob), so a phrase is only
 * ever generated the first time anyone plays it. The browser also remembers
 * the URLs it has received, so repeat plays skip the API entirely.
 */
export class CloudTtsProvider implements AudioProvider {
  readonly id = "cloud-tts";
  readonly label = "Natural voice";
  readonly tier = "free" as const;
  readonly natural = true;

  private urls: Map<string, string> | null = null;
  /** After a quota / configuration error, stop asking the server for a while. */
  private pausedUntil = 0;

  constructor(private readonly isAllowed: (text: string) => boolean) {}

  isSupported(): boolean {
    return typeof window !== "undefined" && typeof Audio !== "undefined" && typeof fetch !== "undefined";
  }

  private cache(): Map<string, string> {
    if (this.urls) return this.urls;
    try {
      this.urls = new Map(Object.entries(JSON.parse(localStorage.getItem(URL_CACHE_KEY) ?? "{}")));
    } catch {
      this.urls = new Map();
    }
    return this.urls;
  }

  private remember(key: string, url: string) {
    const cache = this.cache();
    cache.set(key, url);
    try {
      localStorage.setItem(URL_CACHE_KEY, JSON.stringify(Object.fromEntries(cache)));
    } catch {
      // Storage full or unavailable — the in-memory cache still works.
    }
  }

  canPlay({ text }: Pick<SpeakRequest, "text">): boolean {
    if (!this.isSupported() || !this.isAllowed(text)) return false;
    if (this.cache().has(audioKey(text))) return true;
    return navigator.onLine && Date.now() >= this.pausedUntil;
  }

  private async resolveUrl(text: string, signal: AbortSignal): Promise<string> {
    const key = audioKey(text);
    const cached = this.cache().get(key);
    if (cached) return cached;

    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal,
    });
    if (!response.ok) {
      const { error } = (await response.json().catch(() => ({}))) as { error?: string };
      if (error === "quota" || error === "not-configured") this.pausedUntil = Date.now() + 10 * 60_000;
      throw new AudioPlaybackError("playback-failed", `Natural voice unavailable (${error ?? response.status}).`);
    }
    const { url } = (await response.json()) as { url: string };
    this.remember(key, url);
    return url;
  }

  async speak({ text, rate, onStart, signal }: SpeakRequest): Promise<void> {
    let url: string;
    try {
      url = await this.resolveUrl(text, signal);
    } catch (error) {
      if (signal.aborted) return;
      throw error instanceof AudioPlaybackError
        ? error
        : new AudioPlaybackError("playback-failed", "Natural voice unavailable.");
    }
    try {
      await playAudioUrl(url, { rate, onStart, signal });
    } catch (error) {
      // A stale cached URL (e.g. storage was reset) — forget it so the next tap refetches.
      this.cache().delete(audioKey(text));
      throw error;
    }
  }

  stop(): void {
    stopAudioUrl();
  }
}
