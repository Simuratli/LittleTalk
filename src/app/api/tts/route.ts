import { isSpeakable } from "@/features/audio/speakable";
import { getAudioStore, recordingName } from "@/lib/tts/audio-store";
import { audioToMp3, synthesizeSpeech, TtsError } from "@/lib/tts/gemini-tts";

// Gemini can take a few seconds per phrase; leave headroom for a retry.
export const maxDuration = 60;

/** Requests already generating on this instance, so simultaneous taps share one Gemini call. */
const inFlight = new Map<string, Promise<string>>();

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": status === 200 ? "public, max-age=3600" : "no-store" },
  });
}

/**
 * POST /api/tts  { text }  →  { url, cached }
 *
 * Returns the natural-voice recording for a phrase. The first request
 * generates it with Gemini and stores it (Vercel Blob in production); every
 * later request — from anyone — gets the stored file without calling Gemini.
 */
export async function POST(request: Request) {
  let text: unknown;
  try {
    ({ text } = await request.json());
  } catch {
    return json({ error: "invalid-body" }, 400);
  }
  if (typeof text !== "string" || !text.trim() || text.length > 300) {
    return json({ error: "invalid-text" }, 400);
  }
  // Only phrases that exist in the app — protects the API key and quota.
  if (!isSpeakable(text)) return json({ error: "unknown-phrase" }, 404);

  const store = getAudioStore();
  const name = recordingName(text);

  const existing = await store.find(name);
  if (existing) return json({ url: existing, cached: true });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json({ error: "not-configured" }, 503);

  let job = inFlight.get(name);
  if (!job) {
    job = (async () => {
      const raw = await synthesizeSpeech(text, { apiKey, maxWaitMs: 25_000 });
      return store.save(name, audioToMp3(raw));
    })();
    inFlight.set(name, job);
    job.finally(() => inFlight.delete(name)).catch(() => undefined);
  }

  try {
    const url = await job;
    return json({ url, cached: false });
  } catch (error) {
    if (error instanceof TtsError) {
      console.error(`[tts] ${error.code}: ${error.message}`);
      const status = error.code === "quota" ? 429 : error.code === "unavailable" ? 503 : 502;
      return json({ error: error.code }, status);
    }
    console.error("[tts] unexpected error", error);
    return json({ error: "failed" }, 500);
  }
}
