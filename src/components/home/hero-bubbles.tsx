import { cn } from "@/lib/utils";

const BUBBLES = [
  { en: "Hold on to the handrail.", az: "Reyilinqdən möhkəm tut.", tint: "bg-tint-sage", pos: "top-2 left-6 -rotate-2" },
  { en: "Let’s make some bubbles!", az: "Gəl köpük yaradaq!", tint: "bg-tint-sky", pos: "top-[38%] right-0 rotate-2" },
  { en: "Sweet dreams, sweetheart.", az: "Şirin yuxular, balam.", tint: "bg-tint-lavender", pos: "bottom-2 left-0 -rotate-1" },
];

/** Decorative example phrases beside the hero on large screens. */
export function HeroBubbles() {
  return (
    <div aria-hidden="true" className="relative hidden h-[300px] lg:block">
      <div className="absolute inset-8 rounded-full bg-tint-peach/70 blur-3xl" />
      {BUBBLES.map((bubble) => (
        <div
          key={bubble.en}
          className={cn(
            "absolute max-w-[270px] rounded-3xl border border-border/60 px-5 py-4 shadow-[0_14px_34px_-22px_rgb(52_52_52/0.45)]",
            bubble.tint,
            bubble.pos,
          )}
        >
          <p className="text-[17px] font-semibold text-foreground">{bubble.en}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{bubble.az}</p>
        </div>
      ))}
    </div>
  );
}
