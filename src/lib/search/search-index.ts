import type { Category, CategoryId, Phrase } from "@/types/phrase";
import { normalize, tokenize } from "./normalize";

interface IndexedPhrase {
  phrase: Phrase;
  english: string;
  translation: string;
  alternatives: string;
  tags: string;
  category: string;
  context: string;
  all: string;
}

export type MatchField = "english" | "translation" | "alternatives" | "tags" | "category" | "context";

export interface PhraseSearchResult {
  phrase: Phrase;
  score: number;
  /** The field that best explains why this phrase matched. */
  matchedIn: MatchField;
}

export interface CategorySearchResult {
  category: Category;
  score: number;
}

const FIELD_WEIGHTS: Record<MatchField, number> = {
  english: 10,
  translation: 10,
  alternatives: 6,
  tags: 7,
  category: 4,
  context: 1.5,
};

const FIELDS = Object.keys(FIELD_WEIGHTS) as MatchField[];

function wordStartBonus(haystack: string, token: string): number {
  const index = haystack.indexOf(token);
  if (index === -1) return 0;
  return index === 0 || haystack[index - 1] === " " ? 1.5 : 1;
}

export class PhraseSearchIndex {
  private readonly entries: IndexedPhrase[];
  private readonly categoryEntries: { category: Category; text: string }[];

  constructor(phrases: Phrase[], categories: Category[]) {
    const categoryText = new Map(
      categories.map((c) => [c.id, normalize(`${c.title} ${c.translatedTitle} ${c.shortTitle}`)]),
    );
    this.categoryEntries = categories.map((category) => ({
      category,
      text: normalize(
        `${category.title} ${category.translatedTitle} ${category.shortTitle} ${category.description} ${category.subcategories.join(" ")}`,
      ),
    }));
    this.entries = phrases.map((phrase) => {
      const entry = {
        phrase,
        english: normalize(phrase.english),
        translation: normalize(phrase.translation),
        alternatives: normalize([...phrase.alternatives, phrase.british ?? ""].join(" | ")),
        tags: normalize(phrase.tags.join(" | ")),
        category: `${categoryText.get(phrase.categoryId) ?? ""} ${normalize(phrase.subcategory ?? "")}`,
        context: normalize(phrase.context),
      };
      return { ...entry, all: FIELDS.map((field) => entry[field]).join(" ") };
    });
  }

  search(query: string, options: { limit?: number; categoryId?: CategoryId } = {}): PhraseSearchResult[] {
    const tokens = tokenize(query);
    if (tokens.length === 0) return [];
    const fullQuery = tokens.join(" ");

    const results: PhraseSearchResult[] = [];
    for (const entry of this.entries) {
      if (options.categoryId && entry.phrase.categoryId !== options.categoryId) continue;
      // Every token has to appear somewhere in the phrase's searchable text.
      if (!tokens.every((token) => entry.all.includes(token))) continue;

      let score = 0;
      let bestField: MatchField = "context";
      let bestFieldScore = -1;

      for (const field of FIELDS) {
        const haystack = entry[field];
        let fieldScore = 0;
        for (const token of tokens) {
          fieldScore += wordStartBonus(haystack, token) * FIELD_WEIGHTS[field];
        }
        if (tokens.length > 1 && haystack.includes(fullQuery)) {
          fieldScore += FIELD_WEIGHTS[field] * 3;
        }
        if (field === "english" || field === "translation") {
          if (haystack === fullQuery) fieldScore += 40;
          else if (haystack.startsWith(fullQuery)) fieldScore += 15;
        }
        score += fieldScore;
        if (fieldScore > bestFieldScore) {
          bestFieldScore = fieldScore;
          bestField = field;
        }
      }

      // Prefer shorter, punchier phrases when scores are close.
      score -= entry.english.length / 40;
      results.push({ phrase: entry.phrase, score, matchedIn: bestField });
    }

    results.sort((a, b) => b.score - a.score);
    return options.limit ? results.slice(0, options.limit) : results;
  }

  searchCategories(query: string): CategorySearchResult[] {
    const tokens = tokenize(query);
    if (tokens.length === 0) return [];
    return this.categoryEntries
      .filter(({ text }) => tokens.every((token) => text.includes(token)))
      .map(({ category, text }) => ({
        category,
        score: tokens.reduce((sum, token) => sum + wordStartBonus(text, token), 0),
      }))
      .sort((a, b) => b.score - a.score);
  }
}
