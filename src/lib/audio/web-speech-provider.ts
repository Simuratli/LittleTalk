import { AudioPlaybackError, type AudioProvider, type AudioVoice, type SpeakRequest } from "./types";
import { classifyVoiceQuality, isEnglishVoice, scoreVoice, sortVoices } from "./voices";

type Listener = () => void;

const EMPTY: AudioVoice[] = [];

/**
 * Free, on-device speech using the browser's Web Speech API.
 * Voice quality depends entirely on the user's OS and browser.
 */
export class WebSpeechProvider implements AudioProvider {
  readonly id = "web-speech";
  readonly label = "Device voice";
  readonly tier = "free" as const;

  private voices: AudioVoice[] = EMPTY;
  private nativeVoices = new Map<string, SpeechSynthesisVoice>();
  private listeners = new Set<Listener>();
  private initialized = false;

  isSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  }

  canPlay(): boolean {
    return this.isSupported();
  }

  /** Subscribe to voice list changes (voices load asynchronously in Chrome). */
  subscribe = (listener: Listener): (() => void) => {
    this.ensureInitialized();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Stable snapshot of English voices, best first. */
  getVoices = (): AudioVoice[] => {
    this.ensureInitialized();
    return this.voices;
  };

  getServerVoices = (): AudioVoice[] => EMPTY;

  getDefaultVoice(): AudioVoice | undefined {
    return this.getVoices()[0];
  }

  private ensureInitialized() {
    if (this.initialized || !this.isSupported()) return;
    this.initialized = true;
    this.refreshVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => this.refreshVoices());
  }

  private refreshVoices() {
    const raw = window.speechSynthesis.getVoices();
    const english = raw.filter((voice) => isEnglishVoice(voice));
    this.nativeVoices = new Map(english.map((voice) => [voice.voiceURI, voice]));
    const mapped = english.map<AudioVoice>((voice) => ({
      id: voice.voiceURI,
      name: voice.name,
      lang: voice.lang,
      providerId: this.id,
      quality: classifyVoiceQuality(voice.name),
      local: voice.localService,
    }));
    this.voices = sortVoices(mapped).filter((voice) => scoreVoice(voice) > -100);
    this.listeners.forEach((listener) => listener());
  }

  private resolveVoice(voiceId?: string | null): SpeechSynthesisVoice | undefined {
    this.ensureInitialized();
    if (voiceId && this.nativeVoices.has(voiceId)) return this.nativeVoices.get(voiceId);
    const best = this.voices[0];
    return best ? this.nativeVoices.get(best.id) : undefined;
  }

  speak({ text, rate, voiceId, onStart, signal }: SpeakRequest): Promise<void> {
    if (!this.isSupported()) {
      return Promise.reject(
        new AudioPlaybackError("unsupported", "Speech playback isn’t supported in this browser."),
      );
    }
    const synth = window.speechSynthesis;

    return new Promise<void>((resolve, reject) => {
      if (signal.aborted) return resolve();

      const utterance = new SpeechSynthesisUtterance(text);
      const voice = this.resolveVoice(voiceId);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang ?? "en-US";
      utterance.rate = rate;
      // A touch of extra pitch reads as warmer and friendlier for toddler talk.
      utterance.pitch = 1.05;
      utterance.volume = 1;

      let settled = false;
      // Chrome occasionally never fires `onend` for very short utterances.
      const watchdog = window.setTimeout(() => finish(), Math.max(8000, (text.length * 250) / rate));

      const finish = (error?: AudioPlaybackError) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(watchdog);
        signal.removeEventListener("abort", onAbort);
        if (error) reject(error);
        else resolve();
      };
      const onAbort = () => {
        synth.cancel();
        finish();
      };
      signal.addEventListener("abort", onAbort, { once: true });

      utterance.onstart = () => onStart?.();
      utterance.onend = () => finish();
      utterance.onerror = (event) => {
        if (event.error === "interrupted" || event.error === "canceled") return finish();
        if (event.error === "not-allowed") {
          return finish(new AudioPlaybackError("not-allowed", "Your browser blocked audio. Tap play again."));
        }
        finish(new AudioPlaybackError("playback-failed", "We couldn’t play this phrase. Please try again."));
      };

      // Chrome can get "stuck" paused; resume before speaking.
      if (synth.paused) synth.resume();
      synth.speak(utterance);
    });
  }

  stop(): void {
    if (this.isSupported()) window.speechSynthesis.cancel();
  }
}
