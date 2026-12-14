"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { PlayButton } from "@/components/audio/play-button";
import { CategoryChip } from "@/components/category/category-chip";
import { Highlight } from "@/components/search/highlight";
import { getPhraseHref } from "@/features/phrases/queries";
import { cn } from "@/lib/utils";
import { useLibraryStore } from "@/stores/library-store";
import { usePlaybackStore } from "@/stores/playback-store";
import type { Phrase } from "@/types/phrase";
import { CopyButton } from "./copy-button";
import { FavoriteButton } from "./favorite-button";

export interface PhraseCardProps {
  phrase: Phrase;
  /** Search query to highlight. */
  query?: string;
  showCategory?: boolean;
  showSubcategory?: boolean;
  defaultExpanded?: boolean;
  className?: string;
}

export function PhraseCard({
  phrase,
  query,
  showCategory = false,
  showSubcategory = false,
  defaultExpanded = false,
  className,
}: PhraseCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const detailsId = useId();
  const recordView = useLibraryStore((state) => state.recordView);
  const isPlaying = usePlaybackStore(
    (state) =>
      (state.status === "playing" || state.status === "loading") &&
      (state.currentId === phrase.id || state.currentId?.startsWith(`${phrase.id}#`) === true),
  );

  const toggleExpanded = () => {
    setExpanded((value) => !value);
    if (!expanded) recordView(phrase.id);
  };

  return (
    <article
      data-playing={isPlaying || undefined}
      className={cn(
        "group/card rounded-2xl border border-border/80 bg-card p-4 transition-[border-color,box-shadow] duration-300 sm:p-5",
        "data-[playing]:border-lavender/60 data-[playing]:shadow-[0_0_0_4px_color-mix(in_oklab,var(--lavender)_14%,transparent)]",
        className,
      )}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="min-w-0 flex-1 pt-0.5">
          {(showCategory || showSubcategory) && (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {showCategory && <CategoryChip categoryId={phrase.categoryId} />}
              {showSubcategory && phrase.subcategory && (
                <span className="text-xs font-medium text-muted-foreground">{phrase.subcategory}</span>
              )}
            </div>
          )}
          <p lang="en" className="text-[17px] leading-snug font-semibold text-foreground sm:text-lg">
            <Highlight text={phrase.english} query={query} />
          </p>
          <p lang="az" className="lt-translation mt-1 text-[15px] leading-snug text-muted-foreground">
            <Highlight text={phrase.translation} query={query} />
          </p>
        </div>
        <PlayButton phraseId={phrase.id} text={phrase.audioText} size="lg" />
      </div>

      <div className="mt-3 -mb-1 flex items-center justify-between gap-2 -ml-2">
        <div className="flex items-center">
          <FavoriteButton phraseId={phrase.id} english={phrase.english} />
          <CopyButton text={phrase.english} />
        </div>
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={expanded}
          aria-controls={detailsId}
          className="-mr-2 inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          {expanded ? "Less" : "Details"}
          <ChevronDown
            className={cn("size-4 transition-transform duration-200", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      </div>

      {expanded && (
        <div id={detailsId} className="mt-4 animate-fade-up space-y-4 border-t border-border/70 pt-4">
          <section>
            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">When to say it</h4>
            <p className="mt-1.5 text-[15px] leading-relaxed text-foreground/90">{phrase.context}</p>
          </section>

          {phrase.british && (
            <p className="rounded-xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed text-foreground/90">
              <span className="font-semibold">In British English:</span> “{phrase.british}”
            </p>
          )}

          {phrase.alternatives.length > 0 && (
            <section>
              <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Other ways to say it
              </h4>
              <ul className="mt-2 space-y-1.5">
                {phrase.alternatives.map((alternative, index) => (
                  <li key={alternative} className="flex items-center gap-3 rounded-xl bg-muted/60 py-1.5 pr-1.5 pl-3.5">
                    <span lang="en" className="flex-1 text-[15px] text-foreground">
                      <Highlight text={alternative} query={query} />
                    </span>
                    <PlayButton
                      phraseId={phrase.id}
                      id={`${phrase.id}#alt-${index}`}
                      text={alternative}
                      size="sm"
                      variant="soft"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Link
            href={getPhraseHref(phrase.id)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Open phrase page
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </article>
  );
}
