/**
 * Freemium architecture (not enforced yet).
 *
 * Everything in the MVP is free. Premium features are declared here so the
 * rest of the app can ask `hasFeature()` instead of hard-coding plan logic.
 * When payments arrive, only `getCurrentPlan()` needs to change.
 *
 * The core phrase library, search, favorites, browser audio and offline access
 * are intentionally *always* free.
 */

export type Plan = "free" | "premium";

export type Feature =
  | "core-library"
  | "search"
  | "favorites"
  | "browser-tts"
  | "offline"
  | "premium-voices"
  | "voice-personalities"
  | "british-accent"
  | "extra-collections"
  | "daily-plans"
  | "extra-translations"
  | "custom-collections";

const FEATURES_BY_PLAN: Record<Plan, ReadonlySet<Feature>> = {
  free: new Set<Feature>(["core-library", "search", "favorites", "browser-tts", "offline"]),
  premium: new Set<Feature>([
    "core-library",
    "search",
    "favorites",
    "browser-tts",
    "offline",
    "premium-voices",
    "voice-personalities",
    "british-accent",
    "extra-collections",
    "daily-plans",
    "extra-translations",
    "custom-collections",
  ]),
};

export function getCurrentPlan(): Plan {
  return "free";
}

export function hasFeature(feature: Feature, plan: Plan = getCurrentPlan()): boolean {
  return FEATURES_BY_PLAN[plan].has(feature);
}
