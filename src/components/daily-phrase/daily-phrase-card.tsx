"use client";

import { ArrowRight, Lightbulb } from "lucide-react";
import Link from "next/link";
import { PlayButton } from "@/components/audio/play-button";
import { CategoryChip } from "@/components/category/category-chip";
import { ClientOnly } from "@/components/client-only";
import { CopyButton } from "@/components/phrase/copy-button";
import { FavoriteButton } from "@/components/phrase/favorite-button";
import { getDailyPhrase } from "@/features/daily-phrase/daily-phrase";
import { useToday } from "@/features/daily-phrase/use-today";
import { getPhraseHref } from "@/features/phrases/queries";
import { cn } from "@/lib/utils";

const dateFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

function DailyPhraseContent({ variant }: { variant: "compact" | "hero" }) {
  const today = useToday();
  const phrase = getDailyPhrase(today);
  const hero = variant === "hero";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink-peach">
          Phrase of the day <span className="font-normal text-muted-foreground">· {dateFormat.format(today)}</span>
        </p>
        <CategoryChip categoryId={phrase.categoryId} asLink className="bg-card/70 dark:bg-card/40" />
      </div>

      <div className="mt-5 flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p
            lang="en"
            className={cn(
              "font-heading leading-tight font-semibold text-foreground",
              hero ? "text-[30px] sm:text-[42px]" : "text-[26px] sm:text-[32px]",
            )}
          >
            {phrase.english}
          </p>
          <p lang="az" className="lt-translation mt-2 text-base text-muted-foreground sm:text-lg">
            {phrase.translation}
          </p>
        </div>
        <PlayButton phraseId={phrase.id} text={phrase.audioText} size="lg" className={hero ? "sm:size-14" : undefined} />
      </div>

      <p className="mt-5 flex gap-2.5 rounded-2xl bg-card/70 p-3.5 text-[15px] leading-relaxed text-foreground/90 dark:bg-card/40">
        <Lightbulb className="mt-0.5 size-[18px] shrink-0 text-ink-butter" aria-hidden="true" />
        {phrase.context}
      </p>

      {hero && phrase.alternatives.length > 0 && (
        <div className="mt-5">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Other ways to say it</p>
          <ul className="mt-2 space-y-1.5">
            {phrase.alternatives.map((alternative, index) => (
              <li key={alternative} className="flex items-center gap-3 rounded-xl bg-card/70 py-1.5 pr-1.5 pl-3.5 dark:bg-card/40">
                <span lang="en" className="flex-1 text-[15px]">
                  {alternative}
                </span>
                <PlayButton phraseId={phrase.id} id={`${phrase.id}#daily-alt-${index}`} text={alternative} size="sm" variant="soft" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 -mb-1 flex flex-wrap items-center justify-between gap-2 -ml-2">
        <div className="flex items-center">
          <FavoriteButton phraseId={phrase.id} english={phrase.english} withLabel />
          <CopyButton text={phrase.english} withLabel />
        </div>
        {hero ? (
          <Link
            href={getPhraseHref(phrase.id)}
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-primary hover:text-primary/80"
          >
            Phrase details <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/daily"
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold text-primary hover:text-primary/80"
          >
            Past phrases <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </>
  );
}

function DailyPhraseSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-4 w-48 rounded-full bg-card/80" />
      <div className="mt-6 h-9 w-4/5 rounded-xl bg-card/80" />
      <div className="mt-3 h-5 w-1/2 rounded-full bg-card/70" />
      <div className="mt-6 h-16 rounded-2xl bg-card/70" />
    </div>
  );
}

export function DailyPhraseCard({ variant = "compact", className }: { variant?: "compact" | "hero"; className?: string }) {
  return (
    <section
      aria-label="Phrase of the day"
      className={cn("lt-reveal rounded-3xl bg-tint-peach p-5 sm:p-7", hero(variant), className)}
    >
      <ClientOnly fallback={<DailyPhraseSkeleton />}>
        <DailyPhraseContent variant={variant} />
      </ClientOnly>
    </section>
  );
}

function hero(variant: "compact" | "hero") {
  return variant === "hero" ? "sm:p-9" : "";
}
