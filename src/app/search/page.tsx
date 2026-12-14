import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/search/search-view";

export const metadata: Metadata = {
  title: "Search",
  description: "Search everyday English parenting phrases in English or Azerbaijani.",
};

function SearchSkeleton() {
  return (
    <div className="pt-4" aria-hidden="true">
      <div className="h-14 animate-pulse rounded-full bg-muted" />
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <h1 className="sr-only">Search phrases</h1>
      <Suspense fallback={<SearchSkeleton />}>
        <SearchView />
      </Suspense>
    </div>
  );
}
