import Link from "next/link";
import { CategoryCard, QuickMomentCard } from "@/components/category/category-card";
import { DailyPhraseCard } from "@/components/daily-phrase/daily-phrase-card";
import { HeroBubbles } from "@/components/home/hero-bubbles";
import { FavoritesSection, RecentlyViewedSection } from "@/components/home/library-sections";
import { SectionHeading } from "@/components/layout/section-heading";
import { InstallBanner } from "@/components/pwa/install-banner";
import { SearchForm } from "@/components/search/search-form";
import { categories, getCategory, QUICK_ACCESS_CATEGORY_IDS } from "@/data/categories";
import { getTotalPhraseCount } from "@/features/phrases/queries";
import { SEARCH_SUGGESTIONS } from "@/features/search/search";
import type { Category } from "@/types/phrase";

const quickAccess = QUICK_ACCESS_CATEGORY_IDS.map((id) => getCategory(id)).filter((c): c is Category => Boolean(c));

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <section className="grid items-center gap-8 pt-8 pb-10 sm:pt-14 sm:pb-12 lg:grid-cols-[1.25fr_1fr] lg:pt-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-[13px] font-semibold text-secondary-foreground">
            <span className="size-1.5 rounded-full bg-lavender" aria-hidden="true" />
            Real English for Real Moments
          </p>
          <h1 className="mt-4 font-heading text-[40px] leading-[1.05] font-semibold text-foreground sm:text-[56px] lg:text-[64px]">
            Little moments.
            <br />
            <span className="text-primary">Big conversations.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
            Find the right words for every moment with your little one.
          </p>
          <SearchForm size="lg" className="mt-7 max-w-2xl" />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Try:</span>
            {SEARCH_SUGGESTIONS.slice(0, 5).map((suggestion) => (
              <Link
                key={suggestion}
                href={`/search?q=${encodeURIComponent(suggestion)}`}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:border-lavender/60 hover:bg-secondary"
              >
                {suggestion}
              </Link>
            ))}
          </div>
        </div>
        <HeroBubbles />
      </section>

      <div className="space-y-12 sm:space-y-14">
        <InstallBanner />

        <section aria-labelledby="moments-heading">
          <SectionHeading
            id="moments-heading"
            title="Jump into a moment"
            description="The routines you go through every day."
          />
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6">
            {quickAccess.map((category) => (
              <QuickMomentCard key={category.id} category={category} />
            ))}
          </div>
        </section>

        <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
          <DailyPhraseCard />
          <RecentlyViewedSection />
        </div>

        <FavoritesSection />

        <section aria-labelledby="all-categories-heading">
          <SectionHeading
            id="all-categories-heading"
            title="Browse all categories"
            description={`${categories.length} everyday situations · ${getTotalPhraseCount()} phrases`}
            href="/categories"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
