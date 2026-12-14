import { audioKey } from "./audio-key";
import { playAudioUrl, stopAudioUrl } from "./play-audio-url";
import { AudioPlaybackError, type AudioProvider, type SpeakRequest } from "./types";

/**
 * Plays recordings bundled with the app (`public/audio/`, listed in a manifest
 * keyed by text) — e.g. produced with `npm run audio` or by a voice actor.
 * Texts without a recording fall through to the next provider.
 */
export class PrerecordedAudioProvider implements AudioProvider {
  readonly id = "prerecorded";
  readonly label = "Natural voice";
  readonly tier = "free" as const;
  readonly natural = true;

  constructor(private readonly manifest: Readonly<Record<string, string>>) {}

  isSupported(): boolean {
    return typeof window !== "undefined" && typeof Audio !== "undefined";
  }

  private srcFor(text: string): string | undefined {
    return this.manifest[audioKey(text)];
  }

  canPlay({ text }: Pick<SpeakRequest, "text">): boolean {
    return this.isSupported() && Boolean(this.srcFor(text));
  }

  speak({ text, rate, onStart, signal }: SpeakRequest): Promise<void> {
    const src = this.srcFor(text);
    if (!src) return Promise.reject(new AudioPlaybackError("playback-failed", "No recording for this phrase."));
    return playAudioUrl(src, { rate, onStart, signal });
  }

  stop(): void {
    stopAudioUrl();
  }
}
