import Link from "next/link";
import { getCategory } from "@/data/categories";
import { cn } from "@/lib/utils";
import type { CategoryId } from "@/types/phrase";
import { CategoryIcon } from "./category-icon";
import { TINT_STYLES } from "./category-style";

export function CategoryChip({
  categoryId,
  asLink = false,
  className,
}: {
  categoryId: CategoryId;
  asLink?: boolean;
  className?: string;
}) {
  const category = getCategory(categoryId);
  if (!category) return null;
  const classes = cn(
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
    TINT_STYLES[category.tint].chip,
    asLink && "transition-opacity hover:opacity-80",
    className,
  );
  const content = (
    <>
      <CategoryIcon name={category.icon} className="size-3.5" strokeWidth={2} />
      {category.shortTitle}
    </>
  );
  return asLink ? (
    <Link href={`/categories/${category.id}`} className={classes}>
      {content}
    </Link>
  ) : (
    <span className={classes}>{content}</span>
  );
}
