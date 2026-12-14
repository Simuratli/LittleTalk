/** Stable lookup key for a spoken text (curly vs straight quotes, spacing and case don't matter). */
export function audioKey(text: string): string {
  return text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}
