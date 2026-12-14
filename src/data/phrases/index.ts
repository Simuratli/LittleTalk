import type { CategoryId, Phrase } from "@/types/phrase";
import { aroundTheHousePhrases } from "./around-the-house";
import { animalsPhrases } from "./animals";
import { bathTimePhrases } from "./bath-time";
import { bedtimePhrases } from "./bedtime";
import { choresPhrases } from "./chores";
import { emotionsPhrases } from "./emotions";
import { healthPhrases } from "./health";
import { mealtimePhrases } from "./mealtime";
import { mistakesPhrases } from "./mistakes";
import { morningPhrases } from "./morning";
import { outdoorsPhrases } from "./outdoors";
import { playtimePhrases } from "./playtime";
import { politenessPhrases } from "./politeness";
import { praisePhrases } from "./praise";
import { questionsPhrases } from "./questions";
import { readingPhrases } from "./reading";

export const phrasesByCategory: Record<CategoryId, Phrase[]> = {
  morning: morningPhrases,
  mealtime: mealtimePhrases,
  "bath-time": bathTimePhrases,
  playtime: playtimePhrases,
  outdoors: outdoorsPhrases,
  bedtime: bedtimePhrases,
  praise: praisePhrases,
  politeness: politenessPhrases,
  questions: questionsPhrases,
  mistakes: mistakesPhrases,
  animals: animalsPhrases,
  reading: readingPhrases,
  chores: choresPhrases,
  emotions: emotionsPhrases,
  "around-the-house": aroundTheHousePhrases,
  health: healthPhrases,
};

export const allPhrases: Phrase[] = Object.values(phrasesByCategory).flat();
