import { normalizeWithMap, tokenize } from "./normalize";

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Splits `text` into matched / unmatched segments for every query token,
 * using the same normalization as the search index.
 */
export function getHighlightSegments(text: string, query: string): HighlightSegment[] {
  const tokens = tokenize(query).filter((token) => token.length > 1 || /\d/.test(token));
  if (tokens.length === 0) return [{ text, match: false }];

  const { value, sourceIndex } = normalizeWithMap(text);
  const marked = new Array<boolean>(text.length).fill(false);

  for (const token of tokens) {
    let from = 0;
    while (from <= value.length - token.length) {
      const index = value.indexOf(token, from);
      if (index === -1) break;
      const start = sourceIndex[index];
      const end = sourceIndex[index + token.length - 1];
      for (let i = start; i <= end; i++) marked[i] = true;
      from = index + token.length;
    }
  }

  const segments: HighlightSegment[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = segments[segments.length - 1];
    if (last && last.match === marked[i]) last.text += text[i];
    else segments.push({ text: text[i], match: marked[i] });
  }
  return segments;
}
