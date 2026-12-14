import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryBrowser } from "@/components/category/category-browser";
import { CategoryIcon } from "@/components/category/category-icon";
import { TINT_STYLES } from "@/components/category/category-style";
import { categories, getCategory } from "@/data/categories";
import { getPhraseCount } from "@/features/phrases/queries";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.id }));
}

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.title,
    description: `${getPhraseCount(category.id)} natural English phrases for ${category.title.toLowerCase()} — with Azerbaijani translations and audio.`,
  };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const tint = TINT_STYLES[category.tint];
  const index = categories.findIndex((c) => c.id === category.id);
  const previous = categories[index - 1];
  const next = categories[index + 1];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <Link
        href="/categories"
        className="mt-4 -ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:mt-6"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All categories
      </Link>

      <header className={cn("mt-2 mb-4 rounded-3xl p-5 sm:p-7", tint.surface)}>
        <div className="flex items-start gap-4">
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-2xl bg-card/80 sm:size-14 dark:bg-card/40",
              tint.ink,
            )}
          >
            <CategoryIcon name={category.icon} className="size-6 sm:size-7" />
          </span>
          <div className="min-w-0">
            <h1 className="font-heading text-[26px] leading-tight font-semibold text-foreground sm:text-[34px]">
              {category.title}
            </h1>
            <p lang="az" className="mt-1 text-[15px] text-muted-foreground">
              {category.translatedTitle}
            </p>
          </div>
        </div>
        <p className="mt-4 text-[15px] text-foreground/85 sm:text-base">{category.description}</p>
      </header>

      <CategoryBrowser categoryId={category.id} />

      <nav aria-label="More categories" className="mt-12 grid grid-cols-2 gap-3">
        {previous ? (
          <Link
            href={`/categories/${previous.id}`}
            className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-lavender/50"
          >
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
            </span>
            <span className="mt-1 block text-[15px] font-semibold text-foreground">{previous.shortTitle}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/categories/${next.id}`}
            className="group rounded-2xl border border-border bg-card p-4 text-right transition-colors hover:border-lavender/50"
          >
            <span className="flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground">
              Next <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
            <span className="mt-1 block text-[15px] font-semibold text-foreground">{next.shortTitle}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
