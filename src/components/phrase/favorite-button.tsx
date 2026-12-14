"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { ClientOnly } from "@/components/client-only";
import { cn } from "@/lib/utils";
import { useIsFavorite, useLibraryStore } from "@/stores/library-store";

interface FavoriteButtonProps {
  phraseId: string;
  english: string;
  className?: string;
  withLabel?: boolean;
}

function Shell({
  pressed,
  withLabel,
  className,
  onClick,
  english,
  disabled,
}: {
  pressed: boolean;
  withLabel?: boolean;
  className?: string;
  onClick?: () => void;
  english: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={pressed ? `Remove “${english}” from favorites` : `Add “${english}” to favorites`}
      className={cn(
        "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-95",
        pressed && "text-ink-rose hover:text-ink-rose",
        withLabel && "px-4",
        className,
      )}
    >
      <Heart
        className={cn("size-[18px] transition-transform", pressed && "scale-110 fill-current")}
        strokeWidth={2}
        aria-hidden="true"
      />
      {withLabel && <span>{pressed ? "Saved" : "Save"}</span>}
    </button>
  );
}

function FavoriteToggle({ phraseId, english, className, withLabel }: FavoriteButtonProps) {
  const isFavorite = useIsFavorite(phraseId);
  const toggleFavorite = useLibraryStore((state) => state.toggleFavorite);

  const onClick = () => {
    const added = toggleFavorite(phraseId);
    if (added) {
      toast.success("Saved to favorites", { id: `fav-${phraseId}`, description: english });
    } else {
      toast("Removed from favorites", {
        id: `fav-${phraseId}`,
        description: english,
        action: { label: "Undo", onClick: () => useLibraryStore.getState().addFavorite(phraseId) },
      });
    }
  };

  return (
    <Shell pressed={isFavorite} onClick={onClick} english={english} className={className} withLabel={withLabel} />
  );
}

export function FavoriteButton(props: FavoriteButtonProps) {
  return (
    <ClientOnly fallback={<Shell pressed={false} english={props.english} className={props.className} withLabel={props.withLabel} disabled />}>
      <FavoriteToggle {...props} />
    </ClientOnly>
  );
}
