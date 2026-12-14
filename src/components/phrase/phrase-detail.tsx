"use client";

import { ArrowLeft, ArrowRight, Gauge, Lightbulb, LoaderCircle, RotateCcw, SearchX, Square, Turtle, Volume2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PlayButton } from "@/components/audio/play-button";
import { SoundWave } from "@/components/audio/sound-wave";
import { CategoryChip } from "@/components/category/category-chip";
import { TINT_STYLES } from "@/components/category/category-style";
import { ClientOnly } from "@/components/client-only";
import { EmptyState } from "@/components/layout/empty-state";
import { getCategory } from "@/data/categories";
import { isSpeakable } from "@/features/audio/speakable";
import { useAudioPlayer, useVoices } from "@/features/audio/use-audio-player";
import {
  getPhraseById,
  getPhraseHref,
  getRelatedPhrases,
  getSiblingPhrases,
} from "@/features/phrases/queries";
import { cn } from "@/lib/utils";
import { useLibraryStore } from "@/stores/library-store";
import { usePlaybackStatus } from "@/stores/playback-store";
import { useSettingsStore } from "@/stores/settings-store";
import type { Phrase } from "@/types/phrase";
import { CopyButton } from "./copy-button";
import { FavoriteButton } from "./favorite-button";
import { PhraseRow } from "./phrase-row";

const SLOW_RATE = 0.7;

function ListenControls({ phrase }: { phrase: Phrase }) {
  const { toggle } = useAudioPlayer();
  const status = usePlaybackStatus(phrase.id);
  const slowStatus = usePlaybackStatus(`${phrase.id}#slow`);
  const [hasPlayed, setHasPlayed] = useState(false);
  const active = status === "playing" || status === "loading";
  const slowActive = slowStatus === "playing" || slowStatus === "loading";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={() => {
          setHasPlayed(true);
          toggle({ phraseId: phrase.id, text: phrase.audioText });
        }}
        aria-label={active ? "Stop" : hasPlayed ? "Listen again" : "Listen"}
        className={cn(
          "inline-flex h-14 items-center gap-2.5 rounded-full bg-primary pr-6 pl-5 text-base font-semibold text-primary-foreground shadow-[0_10px_24px_-12px_rgb(122_95_163/0.8)] transition-[transform,background-color] outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-[0.97]",
          active && "ring-4 ring-lavender/30",
        )}
      >
        {status === "loading" ? (
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        ) : status === "playing" ? (
          <Square className="size-4 fill-current" aria-hidden="true" />
        ) : hasPlayed ? (
          <RotateCcw className="size-5" aria-hidden="true" />
        ) : (
          <Volume2 className="size-5" aria-hidden="true" />
        )}
        {active ? "Stop" : hasPlayed ? "Listen again" : "Listen"}
        {status === "playing" && <SoundWave className="ml-1" />}
      </button>
      <button
        type="button"
        onClick={() => toggle({ id: `${phrase.id}#slow`, phraseId: phrase.id, text: phrase.audioText, rate: SLOW_RATE, repeat: 1 })}
        aria-label={slowActive ? "Stop slow playback" : "Listen slowly"}
        className={cn(
          "inline-flex h-14 items-center gap-2 rounded-full border border-border bg-card px-5 text-[15px] font-semibold text-foreground transition-colors outline-none hover:border-lavender/60 focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-[0.97]",
          slowActive && "border-lavender bg-secondary",
        )}
      >
        {slowStatus === "playing" ? <SoundWave /> : <Turtle className="size-5" aria-hidden="true" />}
        Slowly
      </button>
    </div>
  );
}

function AudioMeta({ text }: { text: string }) {
  const naturalVoice = useSettingsStore((state) => state.naturalVoice);
  const rate = useSettingsStore((state) => state.rate);
  const repeat = useSettingsStore((state) => state.repeat);
  const voiceId = useSettingsStore((state) => state.voiceId);
  const voices = useVoices();
  const voice = voices.find((v) => v.id === voiceId) ?? voices[0];

  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted-foreground">
      <Gauge className="size-3.5" aria-hidden="true" />
      {rate}× speed{repeat > 1 && ` · plays ${repeat}×`}
      {naturalVoice && isSpeakable(text) ? " · Natural voice" : voice && ` · ${voice.name}`}
      <Link href="/settings#audio" className="font-medium text-primary underline-offset-4 hover:underline">
        Change
      </Link>
    </p>
  );
}

function PhraseDetailContent({ phrase }: { phrase: Phrase }) {
  const category = getCategory(phrase.categoryId)!;
  const tint = TINT_STYLES[category.tint];
  const { previous, next } = getSiblingPhrases(phrase);
  const related = getRelatedPhrases(phrase, 4);
  const recordView = useLibraryStore((state) => state.recordView);

  useEffect(() => {
    recordView(phrase.id);
  }, [phrase.id, recordView]);

  return (
    <article className="pt-4 sm:pt-6">
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/categories/${category.id}`}
          className="-ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {category.shortTitle}
        </Link>
        {phrase.subcategory && <span className="text-sm text-muted-foreground">· {phrase.subcategory}</span>}
      </div>

      <section className={cn("lt-reveal mt-2 rounded-3xl p-6 sm:p-9", tint.surface)}>
        <CategoryChip categoryId={phrase.categoryId} className="bg-card/70 dark:bg-card/40" />
        <h1 lang="en" className="mt-5 font-heading text-[34px] leading-[1.1] font-semibold text-foreground sm:text-[48px]">
          {phrase.english}
        </h1>
        <p lang="az" className="lt-translation mt-3 text-lg text-muted-foreground sm:text-xl">
          {phrase.translation}
        </p>

        <div className="mt-7">
          <ListenControls phrase={phrase} />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <AudioMeta text={phrase.audioText} />
          <div className="-mr-2 flex items-center">
            <FavoriteButton phraseId={phrase.id} english={phrase.english} withLabel />
            <CopyButton text={phrase.english} withLabel />
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border border-border bg-card p-5 sm:p-7">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <Lightbulb className="size-5 text-ink-butter" aria-hidden="true" />
          When to say it
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-foreground/90">{phrase.context}</p>
        {phrase.british && (
          <p className="mt-4 rounded-2xl bg-muted px-4 py-3 text-[15px] leading-relaxed">
            <span className="font-semibold">In British English:</span> “{phrase.british}”
          </p>
        )}
        <p className="mt-4 text-xs font-medium text-muted-foreground">
          Level: {phrase.difficulty === "easy" ? "Easy — great for everyday use" : "Intermediate — a little longer"}
        </p>
      </section>

      {phrase.alternatives.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-base font-semibold text-foreground">Other ways to say it</h2>
          <ul className="space-y-2">
            {phrase.alternatives.map((alternative, index) => (
              <li
                key={alternative}
                className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card py-2.5 pr-2.5 pl-4"
              >
                <span lang="en" className="flex-1 text-[16px] text-foreground">
                  {alternative}
                </span>
                <CopyButton text={alternative} />
                <PlayButton phraseId={phrase.id} id={`${phrase.id}#alt-${index}`} text={alternative} size="sm" variant="soft" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 text-base font-semibold text-foreground">
            More for {phrase.subcategory ? phrase.subcategory.toLowerCase() : category.shortTitle.toLowerCase()}
          </h2>
          <div className="space-y-2">
            {related.map((item) => (
              <PhraseRow key={item.id} phrase={item} />
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Phrase navigation" className="mt-9 grid grid-cols-2 gap-3">
        {previous ? (
          <Link
            href={getPhraseHref(previous.id)}
            className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-lavender/50"
          >
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
            </span>
            <span className="mt-1 line-clamp-2 block text-[15px] font-semibold text-foreground">{previous.english}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={getPhraseHref(next.id)}
            className="rounded-2xl border border-border bg-card p-4 text-right transition-colors hover:border-lavender/50"
          >
            <span className="flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground">
              Next <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
            <span className="mt-1 line-clamp-2 block text-[15px] font-semibold text-foreground">{next.english}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}

export function PhraseDetailSkeleton() {
  return (
    <div className="animate-pulse pt-6" aria-hidden="true">
      <div className="h-5 w-32 rounded-full bg-muted" />
      <div className="mt-4 h-[300px] rounded-3xl bg-muted" />
      <div className="mt-6 h-36 rounded-3xl bg-muted" />
    </div>
  );
}

export function PhraseDetailView() {
  const searchParams = useSearchParams();
  const phrase = getPhraseById(searchParams.get("id"));

  if (!phrase) {
    return (
      <div className="pt-10">
        <EmptyState
          icon={SearchX}
          title="We couldn’t find that phrase"
          description="It may have been renamed. Try searching for it, or browse the categories."
        >
          <Link
            href="/search"
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Search phrases
          </Link>
          <Link
            href="/categories"
            className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80"
          >
            Browse categories
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <ClientOnly fallback={<PhraseDetailSkeleton />}>
      <PhraseDetailContent key={phrase.id} phrase={phrase} />
    </ClientOnly>
  );
}
