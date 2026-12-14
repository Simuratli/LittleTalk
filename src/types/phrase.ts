export const CATEGORY_IDS = [
  "morning",
  "mealtime",
  "bath-time",
  "playtime",
  "outdoors",
  "bedtime",
  "praise",
  "politeness",
  "questions",
  "mistakes",
  "animals",
  "reading",
  "chores",
  "emotions",
  "around-the-house",
  "health",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type Tint = "lavender" | "peach" | "sage" | "sky" | "butter" | "rose";

export type CategoryIconName =
  | "sunrise"
  | "utensils"
  | "bath"
  | "blocks"
  | "trees"
  | "moon-star"
  | "sparkles"
  | "hand-heart"
  | "message-question"
  | "heart-handshake"
  | "paw-print"
  | "book-open"
  | "washing-machine"
  | "smile"
  | "footprints"
  | "thermometer";

export interface Category {
  id: CategoryId;
  title: string;
  /** Compact label used in quick-access cards and chips. */
  shortTitle: string;
  /** Azerbaijani title, also used for search. */
  translatedTitle: string;
  description: string;
  icon: CategoryIconName;
  tint: Tint;
  /** Display order of subcategories inside the category page. */
  subcategories: string[];
}

export type Difficulty = "easy" | "intermediate";

/** Translation languages. Only Azerbaijani ships today; the type is the extension point. */
export type TranslationLanguage = "az";

export interface Phrase {
  id: string;
  categoryId: CategoryId;
  subcategory?: string;
  english: string;
  translation: string;
  context: string;
  alternatives: string[];
  tags: string[];
  difficulty: Difficulty;
  audioText: string;
  /** Only present when British English uses meaningfully different vocabulary. */
  british?: string;
  /** Position inside the category, used for the curated "Recommended" sort. */
  order: number;
}
