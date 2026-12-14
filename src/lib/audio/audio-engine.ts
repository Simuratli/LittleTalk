import { audioManifest } from "@/data/audio-manifest";
import { isSpeakable } from "@/features/audio/speakable";
import { CloudTtsProvider } from "./cloud-tts-provider";
import { usePlaybackStore } from "@/stores/playback-store";
import { PrerecordedAudioProvider } from "./prerecorded-provider";
import { AudioPlaybackError, type AudioProvider } from "./types";
import { WebSpeechProvider } from "./web-speech-provider";

export interface PlayOptions {
  /** Unique id for UI state (which button shows "playing"). */
  id: string;
  /** Phrase id, used by file-based providers to find a recording. */
  phraseId?: string;
  text: string;
  rate: number;
  voiceId?: string | null;
  repeat?: number;
  /** Use natural recordings when available (default true). */
  useRecordings?: boolean;
}

export interface PlayResult {
  status: "completed" | "stopped" | "error";
  error?: AudioPlaybackError;
}

const PAUSE_BETWEEN_REPEATS_MS = 700;

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

/**
 * Orchestrates playback across providers, independent of any UI framework.
 * Providers are tried in priority order; the first that can voice a phrase wins.
 */
export class AudioEngine {
  private controller: AbortController | null = null;
  private activeProvider: AudioProvider | null = null;

  constructor(private readonly providers: AudioProvider[]) {}

  get webSpeech(): WebSpeechProvider | undefined {
    return this.providers.find((p): p is WebSpeechProvider => p instanceof WebSpeechProvider);
  }

  isSupported(): boolean {
    return this.providers.some((provider) => provider.isSupported());
  }

  private candidates(options: PlayOptions): AudioProvider[] {
    return this.providers.filter(
      (provider) =>
        (options.useRecordings !== false || !provider.natural) &&
        provider.isSupported() &&
        provider.canPlay({ phraseId: options.phraseId, text: options.text }),
    );
  }


  stop() {
    this.controller?.abort();
    this.controller = null;
    this.activeProvider?.stop();
    this.activeProvider = null;
    usePlaybackStore.setState({ currentId: null, status: "idle", repetition: 0, totalRepetitions: 0 });
  }

  /** Play, or stop if this same item is already playing. */
  async toggle(options: PlayOptions): Promise<PlayResult> {
    const { currentId, status } = usePlaybackStore.getState();
    if (currentId === options.id && (status === "playing" || status === "loading")) {
      this.stop();
      return { status: "stopped" };
    }
    return this.play(options);
  }

  async play(options: PlayOptions): Promise<PlayResult> {
    this.stop();
    const candidates = this.candidates(options);
    let provider = candidates[0];
    if (!provider) {
      const error = new AudioPlaybackError(
        "unsupported",
        "Audio isn’t available in this browser. Try Chrome, Edge or Safari.",
      );
      usePlaybackStore.setState({ currentId: options.id, status: "error", error: error.message });
      return { status: "error", error };
    }

    const controller = new AbortController();
    this.controller = controller;
    this.activeProvider = provider;
    const total = Math.max(1, options.repeat ?? 1);

    try {
      for (let i = 1; i <= total; i++) {
        if (controller.signal.aborted) return { status: "stopped" };
        usePlaybackStore.setState({
          currentId: options.id,
          status: "loading",
          repetition: i,
          totalRepetitions: total,
          error: null,
        });
        const request = {
          phraseId: options.phraseId,
          text: options.text,
          rate: options.rate,
          voiceId: options.voiceId,
          signal: controller.signal,
          onStart: () => {
            if (!controller.signal.aborted) usePlaybackStore.setState({ status: "playing" });
          },
        };
        try {
          await provider.speak(request);
        } catch (error) {
          // A recording that can't load (e.g. offline, not cached yet) falls back to the device voice.
          const fallback = candidates[candidates.indexOf(provider) + 1];
          if (!fallback || controller.signal.aborted) throw error;
          provider = fallback;
          this.activeProvider = fallback;
          await fallback.speak(request);
        }
        if (i < total) await wait(PAUSE_BETWEEN_REPEATS_MS, controller.signal);
      }
      if (controller.signal.aborted) return { status: "stopped" };
      this.controller = null;
      this.activeProvider = null;
      usePlaybackStore.setState({ currentId: null, status: "idle", repetition: 0, totalRepetitions: 0 });
      return { status: "completed" };
    } catch (cause) {
      const error =
        cause instanceof AudioPlaybackError
          ? cause
          : new AudioPlaybackError("playback-failed", "We couldn’t play this phrase. Please try again.");
      if (this.controller === controller) {
        this.controller = null;
        this.activeProvider = null;
        usePlaybackStore.setState({ currentId: options.id, status: "error", error: error.message });
      }
      return { status: "error", error };
    }
  }
}

let engine: AudioEngine | null = null;

/**
 * Lazily created singleton. Priority: bundled natural-voice recordings
 * (Kokoro, `npm run audio:kokoro`) → optional on-demand cloud voice
 * (/api/tts, enabled with NEXT_PUBLIC_CLOUD_TTS=1) → the device's built-in voice.
 */
export function getAudioEngine(): AudioEngine {
  engine ??= new AudioEngine([
    new PrerecordedAudioProvider(audioManifest),
    ...(process.env.NEXT_PUBLIC_CLOUD_TTS === "1" ? [new CloudTtsProvider(isSpeakable)] : []),
    new WebSpeechProvider(),
  ]);
  return engine;
}
