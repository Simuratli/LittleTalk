import { cn } from "@/lib/utils";

/** Two speech bubbles — a parent and a little one talking together. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-8", className)} aria-hidden="true">
      <rect x="2" y="4" width="27" height="21" rx="9" fill="#A58BC7" />
      <path d="M8.5 21.5 7 31.5l9.5-8z" fill="#A58BC7" />
      <g stroke="var(--background, #FAF8F4)" strokeWidth="2.5" paintOrder="stroke">
        <rect x="19" y="16.5" width="19" height="15" rx="7.5" fill="#F2C9B5" />
      </g>
      <path d="M30.5 29 35 36.5 26 30z" fill="#F2C9B5" />
      <circle cx="10.5" cy="14.5" r="1.9" fill="#fff" />
      <circle cx="16.5" cy="14.5" r="1.9" fill="#fff" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-heading text-[21px] font-semibold tracking-tight text-foreground">
        Little<span className="text-primary">Talk</span>
      </span>
    </span>
  );
}
