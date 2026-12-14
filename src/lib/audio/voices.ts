import type { AudioVoice, VoiceQuality } from "./types";

/**
 * Ranking heuristics for browser voices. Browsers expose very different voice
 * lists, so we score them to pick the warmest, most natural en-US voice
 * available on the device.
 */

// Novelty and legacy formant voices (mostly macOS) that sound robotic.
const ROBOTIC =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|junior|organ|pipe organ|princess|ralph|superstar|trinoids|whisper|wobble|zarvox|fred|kathy|grandma|grandpa|rocko|shelley|flo|reed|sandy|eddy|espeak|compact)\b/i;

const NATURAL = /\b(natural|neural|premium|siri|wavenet|journey|studio)\b/i;
const ENHANCED = /\b(enhanced|online|google)\b/i;

// Voices widely regarded as warm and clear for en-US on common platforms.
const KNOWN_GOOD = /\b(ava|samantha|allison|aria|jenny|michelle|emma|ana|joanna|google us english|zoe|nicky|evan|nathan|tom)\b/i;

export function classifyVoiceQuality(name: string): VoiceQuality {
  if (NATURAL.test(name)) return "natural";
  if (ENHANCED.test(name)) return "enhanced";
  return "standard";
}

export function scoreVoice(voice: Pick<AudioVoice, "name" | "lang" | "quality" | "local">): number {
  const lang = voice.lang.replace("_", "-").toLowerCase();
  let score = 0;
  if (lang === "en-us") score += 50;
  else if (lang.startsWith("en-")) score += 15;
  else if (lang.startsWith("en")) score += 10;
  else return -1000;

  if (voice.quality === "natural") score += 40;
  if (voice.quality === "enhanced") score += 20;
  if (KNOWN_GOOD.test(voice.name)) score += 12;
  if (ROBOTIC.test(voice.name)) score -= 120;
  return score;
}

export function sortVoices(voices: AudioVoice[]): AudioVoice[] {
  return [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a) || a.name.localeCompare(b.name));
}

export function isEnglishVoice(voice: Pick<AudioVoice, "lang">): boolean {
  return voice.lang.toLowerCase().startsWith("en");
}

/** Human friendly accent label for a BCP-47 language tag. */
export function accentLabel(lang: string): string {
  const region = lang.replace("_", "-").split("-")[1]?.toUpperCase();
  switch (region) {
    case "US":
      return "American";
    case "GB":
      return "British";
    case "AU":
      return "Australian";
    case "CA":
      return "Canadian";
    case "IE":
      return "Irish";
    case "IN":
      return "Indian";
    case "NZ":
      return "New Zealand";
    case "ZA":
      return "South African";
    default:
      return "English";
  }
}
