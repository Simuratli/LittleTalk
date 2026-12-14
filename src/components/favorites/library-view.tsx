"use client";

import { Clock, Headphones, Heart } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/layout/empty-state";
import { PhraseCard } from "@/components/phrase/phrase-card";
import { PhraseRow } from "@/components/phrase/phrase-row";
import { ConfirmAction } from "@/components/layout/confirm-action";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPhraseById } from "@/features/phrases/queries";
import { type LibraryEntry, useLibraryStore } from "@/stores/library-store";
import type { Phrase } from "@/types/phrase";

type Tab = "saved" | "viewed" | "played";
const TABS: Tab[] = ["saved", "viewed", "played"];

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function timeAgo(timestamp: number, now: number): string {
  const minutes = Math.round((timestamp - now) / 60_000);
  if (Math.abs(minutes) < 1) return "just now";
  if (Math.abs(minutes) < 60) return relativeTime.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relativeTime.format(hours, "hour");
  return relativeTime.format(Math.round(hours / 24), "day");
}

function resolve(entries: LibraryEntry[]): { entry: LibraryEntry; phrase: Phrase }[] {
  return entries
    .map((entry) => ({ entry, phrase: getPhraseById(entry.id) }))
    .filter((item): item is { entry: LibraryEntry; phrase: Phrase } => Boolean(item.phrase));
}

export function LibraryView() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("tab");
  const [tab, setTab] = useState<Tab>(TABS.includes(initial as Tab) ? (initial as Tab) : "saved");
  const [now] = useState(() => Date.now());

  const favorites = useLibraryStore((state) => state.favorites);
  const recentlyViewed = useLibraryStore((state) => state.recentlyViewed);
  const recentlyPlayed = useLibraryStore((state) => state.recentlyPlayed);
  const clearFavorites = useLibraryStore((state) => state.clearFavorites);
  const clearRecents = useLibraryStore((state) => state.clearRecents);

  const saved = resolve(favorites);
  const viewed = resolve(recentlyViewed);
  const played = resolve(recentlyPlayed);

  const changeTab = (value: string) => {
    setTab(value as Tab);
    window.history.replaceState(null, "", value === "saved" ? "/favorites" : `/favorites?tab=${value}`);
  };

  return (
    <Tabs value={tab} onValueChange={changeTab}>
      <TabsList className="h-11 w-full rounded-full bg-muted p-1 sm:w-auto">
        <TabsTrigger value="saved" className="h-9 flex-1 rounded-full px-4 sm:flex-none">
          Saved {saved.length > 0 && <span className="text-muted-foreground">{saved.length}</span>}
        </TabsTrigger>
        <TabsTrigger value="viewed" className="h-9 flex-1 rounded-full px-4 sm:flex-none">
          Viewed
        </TabsTrigger>
        <TabsTrigger value="played" className="h-9 flex-1 rounded-full px-4 sm:flex-none">
          Played
        </TabsTrigger>
      </TabsList>

      <TabsContent value="saved" className="mt-5">
        {saved.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Tap the heart on any phrase to save it here. Your favorites stay on this device and work offline."
          >
            <Link
              href="/categories"
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Find phrases
            </Link>
          </EmptyState>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {saved.length === 1 ? "1 saved phrase" : `${saved.length} saved phrases`}
              </p>
              <ConfirmAction
                label="Clear all"
                title="Remove all favorites?"
                description="This removes every saved phrase from this device. This can’t be undone."
                onConfirm={() => {
                  clearFavorites();
                  toast("Favorites cleared");
                }}
              />
            </div>
            <div className="space-y-3">
              {saved.map(({ phrase }) => (
                <PhraseCard key={phrase.id} phrase={phrase} showCategory />
              ))}
            </div>
          </>
        )}
      </TabsContent>

      {(["viewed", "played"] as const).map((key) => {
        const items = key === "viewed" ? viewed : played;
        return (
          <TabsContent key={key} value={key} className="mt-5">
            {items.length === 0 ? (
              <EmptyState
                icon={key === "viewed" ? Clock : Headphones}
                title={key === "viewed" ? "No recently viewed phrases" : "Nothing played yet"}
                description={
                  key === "viewed"
                    ? "Open a phrase or expand its details and it will show up here."
                    : "Phrases you listen to will appear here, so you can practice them again."
                }
              />
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Last {items.length}</p>
                  <ConfirmAction
                    label="Clear history"
                    title="Clear your history?"
                    description="Recently viewed and recently played phrases will be removed. Your favorites stay."
                    onConfirm={() => {
                      clearRecents();
                      toast("History cleared");
                    }}
                  />
                </div>
                <div className="space-y-2">
                  {items.map(({ entry, phrase }) => (
                    <PhraseRow key={phrase.id} phrase={phrase} meta={timeAgo(entry.at, now)} />
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
