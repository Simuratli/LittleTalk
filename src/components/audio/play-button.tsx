"use client";

import { LoaderCircle, Volume2 } from "lucide-react";
import { useAudioPlayer } from "@/features/audio/use-audio-player";
import { cn } from "@/lib/utils";
import { usePlaybackStatus } from "@/stores/playback-store";
import { SoundWave } from "./sound-wave";

type Size = "sm" | "md" | "lg";

const SIZES: Record<Size, { button: string; icon: string }> = {
  sm: { button: "size-9", icon: "size-4" },
  md: { button: "size-11", icon: "size-5" },
  lg: { button: "size-12", icon: "size-[22px]" },
};

export interface PlayButtonProps {
  phraseId: string;
  text: string;
  /** UI id when one phrase has several playable texts (alternatives). */
  id?: string;
  size?: Size;
  variant?: "solid" | "soft";
  className?: string;
}

export function PlayButton({ phraseId, text, id, size = "md", variant = "solid", className }: PlayButtonProps) {
  const playbackId = id ?? phraseId;
  const status = usePlaybackStatus(playbackId);
  const { toggle } = useAudioPlayer();
  const active = status === "playing" || status === "loading";

  return (
    <button
      type="button"
      onClick={() => toggle({ id: playbackId, phraseId, text })}
      aria-label={active ? `Stop: ${text}` : `Listen: ${text}`}
      aria-pressed={active}
      data-status={status}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,background-color,box-shadow] duration-200 outline-none focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-95",
        SIZES[size].button,
        variant === "solid"
          ? "bg-primary text-primary-foreground shadow-[0_6px_16px_-8px_rgb(122_95_163/0.7)] hover:bg-primary/90"
          : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        active && variant === "solid" && "ring-4 ring-lavender/30",
        active && variant === "soft" && "bg-primary text-primary-foreground",
        className,
      )}
    >
      {status === "loading" ? (
        <LoaderCircle className={cn(SIZES[size].icon, "animate-spin")} aria-hidden="true" />
      ) : status === "playing" ? (
        <SoundWave className={size === "sm" ? "h-3.5" : "h-4"} />
      ) : (
        <Volume2 className={SIZES[size].icon} aria-hidden="true" strokeWidth={2} />
      )}
    </button>
  );
}
