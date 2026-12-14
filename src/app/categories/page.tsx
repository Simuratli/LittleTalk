import type { Metadata } from "next";
import { CategoryCard } from "@/components/category/category-card";
import { PageHeader } from "@/components/layout/section-heading";
import { categories } from "@/data/categories";
import { getTotalPhraseCount } from "@/features/phrases/queries";

export const metadata: Metadata = {
  title: "Categories",
  description: "Everyday English phrases for parents, organized by the moments you share with your child.",
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <PageHeader
        title="Categories"
        description={`${categories.length} everyday situations and ${getTotalPhraseCount()} natural phrases — from the first “good morning” to the last “sweet dreams.”`}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
