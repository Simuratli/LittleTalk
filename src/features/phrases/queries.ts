import { categories, getCategory } from "@/data/categories";
import { allPhrases, phrasesByCategory } from "@/data/phrases";
import type { CategoryId, Phrase } from "@/types/phrase";

const phraseMap = new Map(allPhrases.map((phrase) => [phrase.id, phrase]));

if (process.env.NODE_ENV !== "production" && phraseMap.size !== allPhrases.length) {
  const seen = new Set<string>();
  const duplicates = allPhrases.filter((p) => (seen.has(p.id) ? true : (seen.add(p.id), false)));
  throw new Error(`Duplicate phrase ids: ${duplicates.map((p) => p.id).join(", ")}`);
}

export function getAllPhrases(): Phrase[] {
  return allPhrases;
}

export function getPhraseById(id: string | null | undefined): Phrase | undefined {
  return id ? phraseMap.get(id) : undefined;
}

export function getPhrasesByIds(ids: string[]): Phrase[] {
  return ids.map((id) => phraseMap.get(id)).filter((p): p is Phrase => Boolean(p));
}

export function getPhrasesByCategory(categoryId: CategoryId): Phrase[] {
  return phrasesByCategory[categoryId] ?? [];
}

export function getPhraseCount(categoryId: CategoryId): number {
  return getPhrasesByCategory(categoryId).length;
}

export function getTotalPhraseCount(): number {
  return allPhrases.length;
}

/** Previous / next phrase inside the same category, in curated order. */
export function getSiblingPhrases(phrase: Phrase): { previous?: Phrase; next?: Phrase } {
  const list = getPhrasesByCategory(phrase.categoryId);
  const index = list.findIndex((p) => p.id === phrase.id);
  return { previous: list[index - 1], next: list[index + 1] };
}

/** Related phrases: same subcategory first, then the rest of the category. */
export function getRelatedPhrases(phrase: Phrase, limit = 4): Phrase[] {
  const list = getPhrasesByCategory(phrase.categoryId).filter((p) => p.id !== phrase.id);
  const sameSub = list.filter((p) => p.subcategory === phrase.subcategory);
  const others = list.filter((p) => p.subcategory !== phrase.subcategory);
  return [...sameSub, ...others].slice(0, limit);
}

export function getPhraseHref(id: string): string {
  return `/phrase?id=${encodeURIComponent(id)}`;
}

export function getCategoryHref(id: CategoryId): string {
  return `/categories/${id}`;
}

export { categories, getCategory };
