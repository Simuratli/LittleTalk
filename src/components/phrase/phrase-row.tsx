"use client";

import Link from "next/link";
import { PlayButton } from "@/components/audio/play-button";
import { getPhraseHref } from "@/features/phrases/queries";
import { cn } from "@/lib/utils";
import type { Phrase } from "@/types/phrase";

/** Compact phrase row for lists (recently viewed, related phrases). */
export function PhraseRow({ phrase, className, meta }: { phrase: Phrase; className?: string; meta?: string }) {
  return (
    <div
      className={cn(
        "lt-reveal flex items-center gap-3 rounded-2xl border border-border/70 bg-card py-2.5 pr-2.5 pl-4 transition-colors hover:border-lavender/40",
        className,
      )}
    >
      <Link href={getPhraseHref(phrase.id)} className="min-w-0 flex-1 rounded-lg py-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/40">
        <p lang="en" className="truncate text-[15px] font-semibold text-foreground">
          {phrase.english}
        </p>
        <p lang="az" className="lt-translation truncate text-sm text-muted-foreground">
          {phrase.translation}
        </p>
        {meta && <p className="mt-0.5 text-xs text-muted-foreground/90">{meta}</p>}
      </Link>
      <PlayButton phraseId={phrase.id} text={phrase.audioText} size="sm" variant="soft" />
    </div>
  );
}
