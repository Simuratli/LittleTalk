/**
 * Generates natural-sounding audio for every phrase and alternative with
 * Kokoro TTS — a free, open-source voice model that runs on this computer
 * (no account, no API key, no quota). Recordings are saved as small MP3s in
 * public/audio/ and listed in src/data/audio-manifest.json, so the deployed
 * app (e.g. on Vercel) just plays static files.
 *
 *   npm run audio:kokoro                      (everything, voice af_heart)
 *   npm run audio:kokoro -- --voice af_bella  (another voice)
 *   npm run audio:kokoro -- --samples         (one sentence in several voices → audio-samples/)
 *   npm run audio:kokoro -- --limit 20        (try a few first)
 *   npm run audio:kokoro -- --force           (regenerate existing files)
 *
 * The first run downloads the model (~330 MB) once. Resumable: existing files are skipped.
 */
import { KokoroTTS } from "kokoro-js";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { allPhrases } from "../src/data/phrases";
import { audioKey } from "../src/lib/audio/audio-key";
import { encodeMp3, floatToInt16, trimSilence } from "../src/lib/tts/mp3";

type Voice = Parameters<KokoroTTS["generate"]>[1] extends infer O ? (O extends { voice?: infer V } ? V : never) : never;

const ROOT = process.cwd();
const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const VOICE = (arg("--voice") ?? "af_heart") as NonNullable<Voice>;
const LIMIT = arg("--limit") ? Number(arg("--limit")) : Infinity;
const FORCE = args.includes("--force");
const SAMPLES = args.includes("--samples");
// Slightly slower than default sounds calmer and clearer for language learners.
const SPEED = Number(arg("--speed") ?? 0.95);

const MANIFEST_FILE = path.join(ROOT, "src", "data", "audio-manifest.json");
const DIR_NAME = `kokoro-${VOICE.replace(/_/g, "-")}`;
const AUDIO_DIR = path.join(ROOT, "public", "audio", DIR_NAME);
const PUBLIC_PREFIX = `/audio/${DIR_NAME}`;

function fileNameFor(text: string): string {
  const key = audioKey(text);
  const slug = key.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 56);
  const hash = createHash("sha1").update(`${VOICE}|${SPEED}|${key}`).digest("hex").slice(0, 8);
  return `${slug}-${hash}.mp3`;
}

console.log("Loading Kokoro model (first run downloads it once)…");
const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });

async function synthesizeMp3(text: string, voice: NonNullable<Voice>): Promise<Buffer> {
  const audio = await tts.generate(text, { voice, speed: SPEED });
  const samples = floatToInt16(audio.audio as Float32Array);
  return encodeMp3(trimSilence(samples, audio.sampling_rate), audio.sampling_rate);
}

if (SAMPLES) {
  const text = "Rise and shine, sleepyhead! Did you sleep well? Let’s get you dressed.";
  const outDir = path.join(ROOT, "audio-samples");
  await mkdir(outDir, { recursive: true });
  for (const voice of ["af_heart", "af_bella", "af_nicole", "af_sarah", "am_michael", "bf_emma"] as const) {
    await writeFile(path.join(outDir, `kokoro-${voice}.mp3`), await synthesizeMp3(text, voice));
    console.log(`✓ audio-samples/kokoro-${voice}.mp3`);
  }
  process.exit(0);
}

await mkdir(AUDIO_DIR, { recursive: true });

const texts = new Set<string>();
for (const phrase of allPhrases) texts.add(phrase.audioText);
for (const phrase of allPhrases) phrase.alternatives.forEach((alt) => texts.add(alt));

// The manifest always describes exactly one voice: this one.
const manifest: Record<string, string> = {};
const saveManifest = () =>
  writeFile(MANIFEST_FILE, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + "\n");

const queue: string[] = [];
for (const text of texts) {
  const name = fileNameFor(text);
  if (!FORCE && existsSync(path.join(AUDIO_DIR, name))) manifest[audioKey(text)] = `${PUBLIC_PREFIX}/${name}`;
  else queue.push(text);
}
const todo = queue.slice(0, LIMIT);
console.log(`Voice: ${VOICE} · speed ${SPEED} · ${texts.size} texts · ${todo.length} to generate\n`);

let done = 0;
let failed = 0;
const started = Date.now();
for (const text of todo) {
  try {
    const name = fileNameFor(text);
    await writeFile(path.join(AUDIO_DIR, name), await synthesizeMp3(text, VOICE));
    manifest[audioKey(text)] = `${PUBLIC_PREFIX}/${name}`;
    done++;
    if (done % 25 === 0 || done === todo.length) {
      const perItem = (Date.now() - started) / done;
      const left = Math.round((perItem * (todo.length - done)) / 60000);
      console.log(`✓ ${done}/${todo.length}  (~${left} min left)  ${text}`);
      await saveManifest();
    }
  } catch (error) {
    failed++;
    console.error(`✗ ${text}\n  ${(error as Error).message}`);
  }
}
await saveManifest();

// Remove recordings from other voices / older runs that are no longer referenced.
const keep = new Set(Object.values(manifest).map((url) => path.basename(url)));
if (Number.isFinite(LIMIT) === false && failed === 0) {
  const audioRoot = path.join(ROOT, "public", "audio");
  for (const dir of await readdir(audioRoot)) {
    if (dir !== DIR_NAME) await rm(path.join(audioRoot, dir), { recursive: true, force: true });
  }
  for (const file of await readdir(AUDIO_DIR)) if (!keep.has(file)) await rm(path.join(AUDIO_DIR, file));
}

console.log(`\nDone: ${done} generated, ${failed} failed, ${Object.keys(manifest).length} recordings in the manifest.`);
