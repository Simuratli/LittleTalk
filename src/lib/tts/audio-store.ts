import { head, put } from "@vercel/blob";
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { audioKey } from "@/lib/audio/audio-key";
import { TTS_CONFIG } from "./gemini-tts";

/**
 * Shared cache of generated recordings.
 * - On Vercel (BLOB_READ_WRITE_TOKEN set): Vercel Blob — generated once, served to everyone.
 * - Locally without a token: files in .audio-cache/, served by /api/tts/local/[file].
 */
export interface AudioStore {
  readonly kind: "vercel-blob" | "local";
  /** Public URL of an existing recording, or null. */
  find(name: string): Promise<string | null>;
  save(name: string, mp3: Buffer): Promise<string>;
}

/** Stable file name: depends on the text *and* the voice settings, so changing the voice regenerates. */
export function recordingName(text: string): string {
  const key = audioKey(text);
  const hash = createHash("sha256")
    .update(`${TTS_CONFIG.model}|${TTS_CONFIG.voice}|${TTS_CONFIG.style}|${key}`)
    .digest("hex")
    .slice(0, 24);
  const slug = key.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  return `${slug}-${hash}.mp3`;
}

const BLOB_PREFIX = `tts/${TTS_CONFIG.voice.toLowerCase()}/`;

const blobStore: AudioStore = {
  kind: "vercel-blob",
  async find(name) {
    try {
      const blob = await head(BLOB_PREFIX + name);
      return blob.url;
    } catch {
      return null; // BlobNotFoundError (or a transient error → regenerate is safe)
    }
  },
  async save(name, mp3) {
    const blob = await put(BLOB_PREFIX + name, mp3, {
      access: "public",
      contentType: "audio/mpeg",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return blob.url;
  },
};

export const LOCAL_CACHE_DIR = path.join(process.cwd(), ".audio-cache");

export function isSafeRecordingName(name: string): boolean {
  return /^[a-z0-9-]+\.mp3$/.test(name);
}

const localStore: AudioStore = {
  kind: "local",
  async find(name) {
    try {
      await stat(path.join(LOCAL_CACHE_DIR, name));
      return `/api/tts/local/${name}`;
    } catch {
      return null;
    }
  },
  async save(name, mp3) {
    await mkdir(LOCAL_CACHE_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_CACHE_DIR, name), mp3);
    return `/api/tts/local/${name}`;
  },
};

export async function readLocalRecording(name: string): Promise<Buffer | null> {
  if (!isSafeRecordingName(name)) return null;
  try {
    return await readFile(path.join(LOCAL_CACHE_DIR, name));
  } catch {
    return null;
  }
}

export function getAudioStore(): AudioStore {
  return process.env.BLOB_READ_WRITE_TOKEN ? blobStore : localStore;
}
