import { allPhrases } from "@/data/phrases";
import { audioKey } from "@/lib/audio/audio-key";

/**
 * Every text the app can speak: each phrase plus its alternatives.
 * The /api/tts route only voices these, so the Gemini key can't be used for
 * arbitrary text, and the total number of generations is naturally capped.
 */
const speakable = new Set<string>();
for (const phrase of allPhrases) {
  speakable.add(audioKey(phrase.audioText));
  for (const alternative of phrase.alternatives) speakable.add(audioKey(alternative));
}

export function isSpeakable(text: string): boolean {
  return speakable.has(audioKey(text));
}

export function speakableCount(): number {
  return speakable.size;
}
