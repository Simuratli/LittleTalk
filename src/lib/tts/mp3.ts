import { Mp3Encoder } from "@breezystack/lamejs";

/** Converts float samples (-1..1) to 16-bit PCM. */
export function floatToInt16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

/** Trims near-silent edges and leaves a short natural pad. */
export function trimSilence(samples: Int16Array, sampleRate: number): Int16Array {
  const threshold = 500;
  let start = 0;
  let end = samples.length - 1;
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end]) < threshold) end--;
  const pad = Math.round(sampleRate * 0.12);
  return samples.subarray(Math.max(0, start - pad), Math.min(samples.length, end + pad));
}

/** Mono 16-bit PCM → MP3 (64 kbps: clear speech, ~10–20 KB per phrase). */
export function encodeMp3(samples: Int16Array, sampleRate: number, kbps = 64): Buffer {
  const encoder = new Mp3Encoder(1, sampleRate, kbps);
  const chunks: Uint8Array[] = [];
  for (let i = 0; i < samples.length; i += 1152) {
    const chunk = encoder.encodeBuffer(samples.subarray(i, i + 1152));
    if (chunk.length) chunks.push(chunk);
  }
  const end = encoder.flush();
  if (end.length) chunks.push(end);
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
}
