import { allPhrases } from "@/data/phrases";
import type { Phrase } from "@/types/phrase";

/** Small deterministic PRNG so the daily order is stable across devices and reloads. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let dailyOrder: Phrase[] | null = null;

function getDailyOrder(): Phrase[] {
  if (dailyOrder) return dailyOrder;
  const random = mulberry32(20240611);
  const order = [...allPhrases];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  dailyOrder = order;
  return order;
}

/** Number of whole days since the Unix epoch, based on the user's *local* date. */
export function getLocalDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

/** The phrase for a given local day. Stable for the whole day, changes at local midnight. */
export function getDailyPhrase(date: Date): Phrase {
  const order = getDailyOrder();
  return order[getLocalDayNumber(date) % order.length];
}

/** Phrases from the previous `count` days, most recent first. */
export function getPreviousDailyPhrases(date: Date, count: number): { date: Date; phrase: Phrase }[] {
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - (i + 1));
    return { date: day, phrase: getDailyPhrase(day) };
  });
}
