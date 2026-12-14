import { encodeMp3, trimSilence } from "./mp3";

/**
 * Gemini text-to-speech (Interactions API) → compact MP3.
 * Server-side only: used by the /api/tts route and the `npm run audio` script.
 */

export const TTS_CONFIG = {
  // Flash-Lite has a usable free-tier quota; set GEMINI_TTS_MODEL=gemini-3.8-flash-tts on a paid tier.
  model: process.env.GEMINI_TTS_MODEL ?? "gemini-3.8-flash-lite-tts",
  voice: process.env.GEMINI_TTS_VOICE ?? "Sulafat",
  // Keep it short: long style descriptions make Gemini voices drift.
  style: process.env.GEMINI_TTS_STYLE ?? "warm, gentle and cheerful",
};

export class TtsError extends Error {
  constructor(
    message: string,
    public readonly code: "quota" | "auth" | "unavailable" | "failed",
  ) {
    super(message);
    this.name = "TtsError";
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Calls Gemini TTS and returns the raw audio bytes (WAV, 24 kHz mono 16-bit). */
export async function synthesizeSpeech(
  text: string,
  options: { apiKey: string; maxWaitMs?: number },
): Promise<Buffer> {
  const maxWaitMs = options.maxWaitMs ?? 20_000;
  const started = Date.now();

  for (let attempt = 1; ; attempt++) {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": options.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: TTS_CONFIG.model,
        input: [
          {
            type: "user_input",
            content: [{ type: "text", text, annotations: [{ type: "speech_metadata", style: TTS_CONFIG.style }] }],
          },
        ],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: TTS_CONFIG.voice }] },
      }),
    });

    if (response.ok) {
      const json = (await response.json()) as {
        steps?: { type: string; content?: { type: string; data?: string }[] }[];
      };
      const audio = (json.steps ?? [])
        .filter((step) => step.type === "model_output")
        .flatMap((step) => step.content ?? [])
        .filter((part) => part.type === "audio" && part.data)
        .at(-1);
      if (!audio?.data) throw new TtsError("Gemini returned no audio", "failed");
      return Buffer.from(audio.data, "base64");
    }

    const body = (await response.text()).slice(0, 400);
    if (response.status === 401 || response.status === 403) throw new TtsError(body, "auth");
    if (response.status === 429 && /per day|retry in \d+h/i.test(body)) throw new TtsError(body, "quota");

    if (response.status === 429 || response.status >= 500) {
      const retryAfter = Number(response.headers.get("retry-after")) || 0;
      const wait = Math.max(retryAfter * 1000, 2 ** attempt * 1500);
      if (Date.now() - started + wait > maxWaitMs) {
        throw new TtsError(`Gemini busy (HTTP ${response.status}): ${body}`, "unavailable");
      }
      await sleep(wait);
      continue;
    }
    throw new TtsError(`HTTP ${response.status}: ${body}`, "failed");
  }
}

/** Extracts 16-bit PCM samples from a WAV (RIFF) buffer, or treats it as raw L16. */
function pcmFromAudio(buffer: Buffer): { samples: Int16Array; sampleRate: number } {
  const toInt16 = (data: Buffer) => {
    const copy = Buffer.from(data); // fresh buffer → 2-byte aligned
    return new Int16Array(copy.buffer, copy.byteOffset, Math.floor(copy.length / 2));
  };
  if (buffer.toString("ascii", 0, 4) !== "RIFF") return { samples: toInt16(buffer), sampleRate: 24000 };

  let offset = 12;
  let sampleRate = 24000;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === "fmt ") sampleRate = buffer.readUInt32LE(offset + 12);
    if (id === "data") {
      return { samples: toInt16(buffer.subarray(offset + 8, Math.min(buffer.length, offset + 8 + size))), sampleRate };
    }
    offset += 8 + size + (size % 2);
  }
  throw new TtsError("WAV response has no data chunk", "failed");
}

/** Gemini audio → trimmed 64 kbps mono MP3 (~10–20 KB per phrase). */
export function audioToMp3(raw: Buffer): Buffer {
  const { samples, sampleRate } = pcmFromAudio(raw);
  return encodeMp3(trimSilence(samples, sampleRate), sampleRate);
}
