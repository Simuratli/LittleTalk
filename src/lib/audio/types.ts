/**
 * Audio provider abstraction.
 *
 * LittleTalk ships with the free browser Text-to-Speech provider. Premium
 * sources (prerecorded native-speaker audio, AI-generated voices from a TTS
 * vendor) implement the same interface and are registered in the engine with
 * a higher priority — no UI changes needed.
 */

export type AudioProviderId = "prerecorded" | "web-speech" | (string & {});

export type AudioTier = "free" | "premium";

export type VoiceQuality = "standard" | "enhanced" | "natural";

export interface AudioVoice {
  /** Stable identifier (for Web Speech this is the voiceURI). */
  id: string;
  name: string;
  lang: string;
  providerId: AudioProviderId;
  quality: VoiceQuality;
  /** True if the voice runs on-device and works offline. */
  local: boolean;
}

export interface SpeakRequest {
  /** Phrase id — lets file-based providers look up a recording. */
  phraseId?: string;
  text: string;
  rate: number;
  voiceId?: string | null;
  /** Called once audio actually starts playing. */
  onStart?: () => void;
  signal: AbortSignal;
}

export interface AudioProvider {
  readonly id: AudioProviderId;
  readonly label: string;
  readonly tier: AudioTier;
  /** True for human-like voices (recordings / AI voices); false for the device's built-in TTS. */
  readonly natural?: boolean;
  isSupported(): boolean;
  /** Whether this provider can voice this specific request. */
  canPlay(request: Pick<SpeakRequest, "phraseId" | "text">): boolean;
  /** Resolves when playback finishes or is aborted; rejects with {@link AudioPlaybackError}. */
  speak(request: SpeakRequest): Promise<void>;
  stop(): void;
}

export type AudioErrorCode = "unsupported" | "no-voice" | "not-allowed" | "playback-failed";

export class AudioPlaybackError extends Error {
  constructor(
    public readonly code: AudioErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AudioPlaybackError";
  }
}
