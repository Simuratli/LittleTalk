/**
 * Search normalization that is friendly to both English and Azerbaijani input.
 *
 * - Case-insensitive, including the dotted/dotless I pair (İ/I/ı/i).
 * - Diacritic-insensitive: ə→e, ş→s, ç→c, ğ→g, ö→o, ü→u, ı→i — so parents can
 *   type "isigi sondur" on a keyboard without Azerbaijani letters.
 * - Apostrophes are dropped so "lets" matches "Let’s".
 *
 * Every normalized character keeps a pointer to its source index, which lets
 * the UI highlight matches in the original text.
 */

const CHAR_MAP: Record<string, string> = {
  ə: "e",
  Ə: "e",
  ı: "i",
  I: "i",
  İ: "i",
  ş: "s",
  Ş: "s",
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ö: "o",
  Ö: "o",
  ü: "u",
  Ü: "u",
  "’": "",
  "'": "",
  "‘": "",
  "“": "",
  "”": "",
  '"': "",
};

function normalizeChar(char: string): string {
  const mapped = CHAR_MAP[char];
  if (mapped !== undefined) return mapped;
  const base = char.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return base.length === 1 ? base : char.toLowerCase().charAt(0);
}

export interface NormalizedText {
  value: string;
  /** For each character in `value`, the index of its source character. */
  sourceIndex: number[];
}

export function normalizeWithMap(text: string): NormalizedText {
  let value = "";
  const sourceIndex: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const mapped = normalizeChar(text[i]);
    if (!mapped) continue;
    // Collapse any punctuation/whitespace into single spaces.
    const ch = /[a-z0-9]/.test(mapped) ? mapped : " ";
    if (ch === " " && value.endsWith(" ")) continue;
    value += ch;
    sourceIndex.push(i);
  }
  return { value, sourceIndex };
}

export function normalize(text: string): string {
  return normalizeWithMap(text).value.trim();
}

export function tokenize(query: string): string[] {
  return normalize(query)
    .split(" ")
    .filter((token) => token.length > 0);
}
