import type { Metadata } from "next";
import { ClientOnly } from "@/components/client-only";
import { LibraryView } from "@/components/favorites/library-view";
import { PageHeader } from "@/components/layout/section-heading";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Your saved phrases and recently viewed or played phrases.",
};

function LibrarySkeleton() {
  return (
    <div aria-hidden="true">
      <div className="h-11 w-full animate-pulse rounded-full bg-muted sm:w-80" />
      <div className="mt-5 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <PageHeader title="Favorites" description="Phrases you’ve saved, plus what you’ve recently viewed and played." />
      <ClientOnly fallback={<LibrarySkeleton />}>
        <LibraryView />
      </ClientOnly>
    </div>
  );
}
