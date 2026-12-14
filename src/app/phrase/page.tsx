import type { Metadata } from "next";
import { Suspense } from "react";
import { PhraseDetailSkeleton, PhraseDetailView } from "@/components/phrase/phrase-detail";

export const metadata: Metadata = {
  title: "Phrase",
  description: "Listen to a natural English phrase, see when to use it, and learn other ways to say it.",
};

/**
 * One static page serves every phrase (`/phrase?id=...`), so the whole library
 * stays available offline once this page has been cached.
 */
export default function PhrasePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <Suspense fallback={<PhraseDetailSkeleton />}>
        <PhraseDetailView />
      </Suspense>
    </div>
  );
}
