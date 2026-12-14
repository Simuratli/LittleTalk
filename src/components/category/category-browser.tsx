"use client";

import { ArrowUpDown, Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { EmptyState } from "@/components/layout/empty-state";
import { PhraseCard } from "@/components/phrase/phrase-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getCategory } from "@/data/categories";
import { getPhrasesByCategory } from "@/features/phrases/queries";
import { getSearchIndex } from "@/features/search/search";
import { cn } from "@/lib/utils";
import { useLibraryStore } from "@/stores/library-store";
import type { CategoryId, Phrase } from "@/types/phrase";

type SortMode = "recommended" | "alphabetical" | "played";

const SORT_LABELS: Record<SortMode, string> = {
  recommended: "Recommended",
  alphabetical: "A–Z",
  played: "Most played by you",
};

const ALL = "__all__";

export function CategoryBrowser({ categoryId }: { categoryId: CategoryId }) {
  const category = getCategory(categoryId)!;
  const phrases = getPhrasesByCategory(categoryId);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [subcategory, setSubcategory] = useState<string>(ALL);
  const [sort, setSort] = useState<SortMode>("recommended");
  const playCounts = useLibraryStore((state) => state.playCounts);

  const subcategoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const phrase of phrases) {
      if (phrase.subcategory) counts.set(phrase.subcategory, (counts.get(phrase.subcategory) ?? 0) + 1);
    }
    return counts;
  }, [phrases]);

  const visible = useMemo(() => {
    const trimmed = deferredQuery.trim();
    let list: Phrase[] = trimmed
      ? getSearchIndex()
          .search(trimmed, { categoryId })
          .map((result) => result.phrase)
      : phrases;
    if (subcategory !== ALL) list = list.filter((phrase) => phrase.subcategory === subcategory);
    if (sort === "alphabetical") {
      list = [...list].sort((a, b) => a.english.localeCompare(b.english, "en"));
    } else if (sort === "played") {
      list = [...list].sort((a, b) => (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0) || a.order - b.order);
    }
    return list;
  }, [deferredQuery, categoryId, phrases, subcategory, sort, playCounts]);

  // Group by subcategory only in the default, unfiltered view.
  const grouped = sort === "recommended" && !deferredQuery.trim() && subcategory === ALL;
  const groups = useMemo(() => {
    if (!grouped) return null;
    return category.subcategories
      .map((name) => ({ name, phrases: visible.filter((phrase) => phrase.subcategory === name) }))
      .filter((group) => group.phrases.length > 0);
  }, [grouped, category.subcategories, visible]);

  const hasFilters = Boolean(query.trim()) || subcategory !== ALL;

  return (
    <div>
      <div className="sticky top-14 z-30 -mx-4 border-b border-border/60 bg-background/90 px-4 pt-3 pb-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:top-16">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="category-search" className="sr-only">
              Search in {category.title}
            </label>
            <input
              id="category-search"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search in ${category.shortTitle}...`}
              className="h-11 w-full rounded-full border border-input bg-card pr-10 pl-10 text-[15px] outline-none placeholder:text-muted-foreground/90 focus:border-lavender focus:ring-4 focus:ring-lavender/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <Select value={sort} onValueChange={(value) => setSort(value as SortMode)}>
            <SelectTrigger
              aria-label="Sort phrases"
              className="h-11! w-11 justify-center rounded-full border-input bg-card px-0 sm:w-auto sm:justify-between sm:px-4 [&>svg:last-child]:hidden sm:[&>svg:last-child]:block"
            >
              <ArrowUpDown className="size-4 text-muted-foreground sm:hidden" aria-hidden="true" />
              <span className="hidden sm:inline">
                <SelectValue />
              </span>
            </SelectTrigger>
            <SelectContent align="end" className="rounded-xl">
              {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
                <SelectItem key={mode} value={mode} className="py-2">
                  {SORT_LABELS[mode]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6" role="group" aria-label="Filter by subcategory">
          {[ALL, ...category.subcategories].map((name) => {
            const active = subcategory === name;
            const count = name === ALL ? phrases.length : (subcategoryCounts.get(name) ?? 0);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setSubcategory(name)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
                  active
                    ? "border-transparent bg-foreground text-background"
                    : "border-border bg-card text-foreground hover:border-lavender/50",
                )}
              >
                {name === ALL ? "All" : name}
                <span className={cn("text-xs", active ? "text-background/70" : "text-muted-foreground")}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-5 mb-3 text-sm text-muted-foreground" aria-live="polite">
        {hasFilters
          ? `${visible.length} of ${phrases.length} phrases`
          : `${phrases.length} phrases`}
        {sort !== "recommended" && ` · sorted ${SORT_LABELS[sort].toLowerCase()}`}
      </p>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={`No phrases match “${query.trim() || subcategory}”`}
          description={`Try a different word, or search across all categories — the phrase you need might live somewhere else.`}
        >
          {query.trim() && (
            <Link
              href={`/search?q=${encodeURIComponent(query.trim())}`}
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Search all categories
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSubcategory(ALL);
            }}
            className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80"
          >
            Clear filters
          </button>
        </EmptyState>
      ) : groups ? (
        <div className="space-y-9">
          {groups.map((group) => (
            <section key={group.name} aria-labelledby={`sub-${slug(group.name)}`}>
              <h2
                id={`sub-${slug(group.name)}`}
                className="mb-3 flex items-baseline gap-2 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase"
              >
                {group.name}
                <span className="font-normal normal-case">· {group.phrases.length}</span>
              </h2>
              <div className="space-y-3">
                {group.phrases.map((phrase) => (
                  <PhraseCard key={phrase.id} phrase={phrase} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((phrase) => (
            <PhraseCard key={phrase.id} phrase={phrase} query={deferredQuery} showSubcategory={subcategory === ALL} />
          ))}
        </div>
      )}
    </div>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
