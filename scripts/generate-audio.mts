/**
 * OPTIONAL bulk generation. The app already generates natural-voice audio on
 * demand through /api/tts (and caches it in Vercel Blob), so you don't need
 * this script. Use it only if you want recordings bundled with the app in
 * public/audio/ ahead of time (e.g. on a paid Gemini tier).
 *
 *   npm run audio                 (all phrases + alternatives)
 *   npm run audio -- --main-only  (only the main phrases)
 *   npm run audio -- --limit 20   (try a few first)
 *   npm run audio -- --force      (regenerate existing files)
 *
 * Needs GEMINI_API_KEY in .env.local. Resumable: existing files are skipped.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
function loadEnvFile(file: string) {
  const full = path.join(ROOT, file);
  if (!existsSync(full)) return;
  for (const line of readFileSync(full, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}
// Load env before importing the TTS module (it reads GEMINI_TTS_* at import time).
loadEnvFile(".env.local");
loadEnvFile(".env");

const { allPhrases } = await import("../src/data/phrases");
const { audioKey } = await import("../src/lib/audio/audio-key");
const { recordingName } = await import("../src/lib/tts/audio-store");
const { audioToMp3, synthesizeSpeech, TTS_CONFIG, TtsError } = await import("../src/lib/tts/gemini-tts");

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error("✗ GEMINI_API_KEY is missing. Add it to .env.local and run again.");
  process.exit(1);
}

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const MAIN_ONLY = args.includes("--main-only");
const limitIndex = args.indexOf("--limit");
const LIMIT = limitIndex >= 0 ? Number(args[limitIndex + 1]) : Infinity;

const AUDIO_DIR = path.join(ROOT, "public", "audio", TTS_CONFIG.voice.toLowerCase());
const PUBLIC_PREFIX = `/audio/${TTS_CONFIG.voice.toLowerCase()}`;
const MANIFEST_FILE = path.join(ROOT, "src", "data", "audio-manifest.json");

await mkdir(AUDIO_DIR, { recursive: true });
const manifest: Record<string, string> = existsSync(MANIFEST_FILE) ? JSON.parse(readFileSync(MANIFEST_FILE, "utf8")) : {};
const saveManifest = () =>
  writeFile(MANIFEST_FILE, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + "\n");

const texts = new Set<string>();
for (const phrase of allPhrases) texts.add(phrase.audioText);
if (!MAIN_ONLY) for (const phrase of allPhrases) phrase.alternatives.forEach((alt) => texts.add(alt));

const queue = [...texts]
  .filter((text) => {
    const name = recordingName(text);
    if (!FORCE && existsSync(path.join(AUDIO_DIR, name))) {
      manifest[audioKey(text)] = `${PUBLIC_PREFIX}/${name}`;
      return false;
    }
    return true;
  })
  .slice(0, LIMIT);

console.log(`Model: ${TTS_CONFIG.model} · Voice: ${TTS_CONFIG.voice}`);
console.log(`${texts.size} texts total · ${queue.length} to generate\n`);

let done = 0;
let failed = 0;
for (const text of queue) {
  try {
    const mp3 = audioToMp3(await synthesizeSpeech(text, { apiKey: API_KEY, maxWaitMs: 120_000 }));
    const name = recordingName(text);
    await writeFile(path.join(AUDIO_DIR, name), mp3);
    manifest[audioKey(text)] = `${PUBLIC_PREFIX}/${name}`;
    done++;
    console.log(`✓ [${done}] ${text}`);
    if (done % 10 === 0) await saveManifest();
  } catch (error) {
    if (error instanceof TtsError && (error.code === "quota" || error.code === "auth")) {
      console.error(`\n✗ ${error.code === "quota" ? "Daily quota reached" : "API key rejected"}: ${error.message}`);
      break;
    }
    failed++;
    console.error(`✗ ${text}\n  ${(error as Error).message}`);
  }
}
await saveManifest();
console.log(`\nDone: ${done} generated, ${failed} failed, ${Object.keys(manifest).length} recordings in the manifest.`);
