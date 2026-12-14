"use client";

import { Clock, Heart } from "lucide-react";
import Link from "next/link";
import { ClientOnly } from "@/components/client-only";
import { EmptyState } from "@/components/layout/empty-state";
import { SectionHeading } from "@/components/layout/section-heading";
import { PhraseRow } from "@/components/phrase/phrase-row";
import { getPhrasesByIds } from "@/features/phrases/queries";
import { useLibraryStore } from "@/stores/library-store";

function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-[68px] animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}

function RecentlyViewedList() {
  const recent = useLibraryStore((state) => state.recentlyViewed);
  const phrases = getPhrasesByIds(recent.slice(0, 4).map((entry) => entry.id));

  if (phrases.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="Nothing here yet"
        description="Phrases you open will show up here, so you can find them again quickly."
        className="py-8 sm:py-10"
      >
        <Link
          href="/categories"
          className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80"
        >
          Browse categories
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="space-y-2">
      {phrases.map((phrase) => (
        <PhraseRow key={phrase.id} phrase={phrase} />
      ))}
    </div>
  );
}

export function RecentlyViewedSection() {
  return (
    <section aria-labelledby="recent-heading">
      <SectionHeading id="recent-heading" title="Recently viewed" href="/favorites?tab=viewed" linkLabel="History" />
      <ClientOnly fallback={<RowsSkeleton />}>
        <RecentlyViewedList />
      </ClientOnly>
    </section>
  );
}

function FavoritesGrid() {
  const favorites = useLibraryStore((state) => state.favorites);
  const phrases = getPhrasesByIds(favorites.slice(0, 6).map((entry) => entry.id));

  if (phrases.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Save the phrases you love"
        description="Tap the heart on any phrase to keep it here. Favorites are saved on this device and work offline."
        className="py-8 sm:py-10"
      />
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {phrases.map((phrase) => (
        <PhraseRow key={phrase.id} phrase={phrase} />
      ))}
    </div>
  );
}

export function FavoritesSection() {
  return (
    <section aria-labelledby="favorites-heading">
      <SectionHeading id="favorites-heading" title="Your favorites" href="/favorites" />
      <ClientOnly fallback={<RowsSkeleton rows={2} />}>
        <FavoritesGrid />
      </ClientOnly>
    </section>
  );
}
