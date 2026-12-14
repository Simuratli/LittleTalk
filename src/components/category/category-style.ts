import type { Tint } from "@/types/phrase";

/** Static class names per tint (kept literal so Tailwind can see them). */
export const TINT_STYLES: Record<Tint, { surface: string; ink: string; chip: string; ring: string }> = {
  lavender: {
    surface: "bg-tint-lavender",
    ink: "text-ink-lavender",
    chip: "bg-tint-lavender text-ink-lavender",
    ring: "hover:border-ink-lavender/30",
  },
  peach: {
    surface: "bg-tint-peach",
    ink: "text-ink-peach",
    chip: "bg-tint-peach text-ink-peach",
    ring: "hover:border-ink-peach/30",
  },
  sage: {
    surface: "bg-tint-sage",
    ink: "text-ink-sage",
    chip: "bg-tint-sage text-ink-sage",
    ring: "hover:border-ink-sage/30",
  },
  sky: {
    surface: "bg-tint-sky",
    ink: "text-ink-sky",
    chip: "bg-tint-sky text-ink-sky",
    ring: "hover:border-ink-sky/30",
  },
  butter: {
    surface: "bg-tint-butter",
    ink: "text-ink-butter",
    chip: "bg-tint-butter text-ink-butter",
    ring: "hover:border-ink-butter/30",
  },
  rose: {
    surface: "bg-tint-rose",
    ink: "text-ink-rose",
    chip: "bg-tint-rose text-ink-rose",
    ring: "hover:border-ink-rose/30",
  },
};
