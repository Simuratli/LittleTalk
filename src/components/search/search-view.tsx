"use client";

import { Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CategoryChip } from "@/components/category/category-chip";
import { QuickMomentCard } from "@/components/category/category-card";
import { EmptyState } from "@/components/layout/empty-state";
import { PhraseCard } from "@/components/phrase/phrase-card";
import { categories } from "@/data/categories";
import { getSearchIndex, SEARCH_SUGGESTIONS } from "@/features/search/search";

const PAGE_SIZE = 30;

export function SearchView() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the URL shareable without adding a history entry per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = query.trim();
      const url = trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search";
      if (`${window.location.pathname}${window.location.search}` !== url) {
        window.history.replaceState(null, "", url);
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const index = getSearchIndex();
  const trimmed = deferredQuery.trim();
  const results = useMemo(() => (trimmed ? index.search(trimmed) : []), [index, trimmed]);
  const categoryResults = useMemo(() => (trimmed ? index.searchCategories(trimmed).slice(0, 4) : []), [index, trimmed]);

  const setQueryAndReset = (value: string) => {
    setQuery(value);
    setLimit(PAGE_SIZE);
  };

  const runSuggestion = (value: string) => {
    setQueryAndReset(value);
    inputRef.current?.focus();
  };

  return (
    <div>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          inputRef.current?.blur();
        }}
        className="sticky top-14 z-30 -mx-4 bg-background/90 px-4 pt-4 pb-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:top-16"
      >
        <label htmlFor="global-search" className="sr-only">
          Search phrases
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus
            value={query}
            onChange={(event) => setQueryAndReset(event.target.value)}
            placeholder="Search in English or Azerbaijani..."
            className="h-14 w-full rounded-full border border-input bg-card pr-12 pl-12 text-base outline-none placeholder:text-muted-foreground/90 focus:border-lavender focus:ring-4 focus:ring-lavender/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => runSuggestion("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {!trimmed ? (
        <div className="mt-6 space-y-10">
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground">Try searching for</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {SEARCH_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => runSuggestion(suggestion)}
                  className="rounded-full border border-border bg-card px-3.5 py-2 text-sm text-foreground transition-colors hover:border-lavender/60 hover:bg-secondary"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Search English phrases, Azerbaijani translations, keywords or situations. Azerbaijani letters are
              optional — “isigi sondur” finds “işığı söndür”.
            </p>
          </section>
          <section>
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Or jump into a moment</h2>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {categories.slice(0, 8).map((category) => (
                <QuickMomentCard key={category.id} category={category} />
              ))}
            </div>
          </section>
        </div>
      ) : results.length === 0 && categoryResults.length === 0 ? (
        <EmptyState
          icon={SearchX}
          className="mt-6"
          title={`No phrases found for “${trimmed}”`}
          description="Try a shorter or simpler word, check the spelling, or search in the other language."
        >
          {SEARCH_SUGGESTIONS.slice(0, 4).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => runSuggestion(suggestion)}
              className="rounded-full bg-secondary px-3.5 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
            >
              {suggestion}
            </button>
          ))}
        </EmptyState>
      ) : (
        <div className="mt-4">
          {categoryResults.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Categories:</span>
              {categoryResults.map(({ category }) => (
                <CategoryChip key={category.id} categoryId={category.id} asLink className="py-1.5 text-[13px]" />
              ))}
            </div>
          )}
          <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
            {results.length === 1 ? "1 phrase" : `${results.length} phrases`} for “{trimmed}”
          </p>
          <div className="space-y-3">
            {results.slice(0, limit).map(({ phrase }) => (
              <PhraseCard key={phrase.id} phrase={phrase} query={trimmed} showCategory />
            ))}
          </div>
          {results.length > limit && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((value) => value + PAGE_SIZE)}
                className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:border-lavender/60"
              >
                Show more ({results.length - limit} left)
              </button>
            </div>
          )}
          {results.length > 0 && (
            <p className="mt-8 text-center text-sm text-muted-foreground">
              Not what you need?{" "}
              <Link href="/categories" className="font-semibold text-primary hover:underline">
                Browse all categories
              </Link>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
