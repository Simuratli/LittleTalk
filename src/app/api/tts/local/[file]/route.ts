import { readLocalRecording } from "@/lib/tts/audio-store";

/** Serves locally cached recordings during development (production uses Vercel Blob URLs). */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const mp3 = await readLocalRecording(file);
  if (!mp3) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(mp3), {
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
