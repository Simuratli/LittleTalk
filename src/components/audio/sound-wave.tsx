import { cn } from "@/lib/utils";

/** Small animated equalizer shown while a phrase is playing. */
export function SoundWave({ className }: { className?: string }) {
  return (
    <span className={cn("flex h-4 items-center gap-[3px]", className)} aria-hidden="true">
      {[0, 0.2, 0.4, 0.1].map((delay, i) => (
        <span
          key={i}
          className="block h-full w-[3px] origin-center animate-soundwave rounded-full bg-current motion-reduce:animate-none motion-reduce:scale-y-75"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}
