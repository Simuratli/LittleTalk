import Link from "next/link";
import { getPhraseCount } from "@/features/phrases/queries";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/phrase";
import { CategoryIcon } from "./category-icon";
import { TINT_STYLES } from "./category-style";

export function CategoryCard({ category, className }: { category: Category; className?: string }) {
  const tint = TINT_STYLES[category.tint];
  const count = getPhraseCount(category.id);

  return (
    <Link
      href={`/categories/${category.id}`}
      className={cn(
        "group flex min-h-[168px] flex-col rounded-2xl border border-transparent p-4 transition-[transform,border-color,box-shadow] duration-200 outline-none hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-18px_rgb(52_52_52/0.45)] focus-visible:ring-4 focus-visible:ring-ring/40 active:translate-y-0 active:scale-[0.99] sm:min-h-[184px] sm:p-5",
        tint.surface,
        tint.ring,
        className,
      )}
    >
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-xl bg-card/80 shadow-[0_1px_2px_rgb(52_52_52/0.05)] dark:bg-card/40",
          tint.ink,
        )}
      >
        <CategoryIcon name={category.icon} className="size-[22px]" />
      </span>
      <h3 className="mt-4 text-[15px] leading-snug font-semibold text-foreground sm:text-base">{category.title}</h3>
      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted-foreground sm:text-sm">
        {category.description}
      </p>
      <p className={cn("mt-auto pt-3 text-xs font-semibold", tint.ink)}>{count} phrases</p>
    </Link>
  );
}

export function QuickMomentCard({ category }: { category: Category }) {
  const tint = TINT_STYLES[category.tint];
  return (
    <Link
      href={`/categories/${category.id}`}
      className={cn(
        "group flex flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center transition-[transform,box-shadow] duration-200 outline-none hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-18px_rgb(52_52_52/0.5)] focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-[0.97] sm:py-5",
        tint.surface,
      )}
    >
      <span className={cn("flex size-11 items-center justify-center rounded-full bg-card/80 dark:bg-card/40", tint.ink)}>
        <CategoryIcon name={category.icon} className="size-[22px]" />
      </span>
      <span className="text-sm font-semibold text-foreground">{category.shortTitle}</span>
    </Link>
  );
}
