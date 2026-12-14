import { categories } from "@/data/categories";
import { allPhrases } from "@/data/phrases";
import { PhraseSearchIndex } from "@/lib/search/search-index";

let index: PhraseSearchIndex | null = null;

/** Lazily built, module-level search index shared by every search surface. */
export function getSearchIndex(): PhraseSearchIndex {
  index ??= new PhraseSearchIndex(allPhrases, categories);
  return index;
}

export const SEARCH_SUGGESTIONS = [
  "işığı söndür",
  "pilləkən",
  "bath",
  "sleepy",
  "thank you",
  "colors",
  "hurt",
  "dəsmal",
];
