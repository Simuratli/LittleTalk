import type { CategoryId, Difficulty, Phrase } from "@/types/phrase";

/**
 * Compact authoring format for phrase content. Every seed is expanded into a
 * full, strongly typed {@link Phrase} so the content files stay readable.
 */
export interface PhraseSeed {
  /** Natural American English phrase. */
  en: string;
  /** Natural Azerbaijani translation. */
  az: string;
  /** When a native-speaking parent would say it. */
  ctx: string;
  /** Alternative natural expressions. */
  alt?: string[];
  /** Extra search keywords (English and Azerbaijani). */
  tags?: string[];
  level?: Difficulty;
  /** Override the text sent to speech synthesis. */
  audio?: string;
  /** British English version, only when the vocabulary differs. */
  uk?: string;
  /** Override the generated id (used to keep ids unique). */
  id?: string;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function definePhrases(
  categoryId: CategoryId,
  groups: Record<string, PhraseSeed[]>,
): Phrase[] {
  const phrases: Phrase[] = [];
  let order = 0;
  for (const [subcategory, seeds] of Object.entries(groups)) {
    for (const seed of seeds) {
      phrases.push({
        id: seed.id ?? slugify(seed.en),
        categoryId,
        subcategory,
        english: seed.en,
        translation: seed.az,
        context: seed.ctx,
        alternatives: seed.alt ?? [],
        tags: seed.tags ?? [],
        difficulty: seed.level ?? (seed.en.split(" ").length > 6 ? "intermediate" : "easy"),
        audioText: seed.audio ?? seed.en,
        ...(seed.uk ? { british: seed.uk } : {}),
        order: order++,
      });
    }
  }
  return phrases;
}
