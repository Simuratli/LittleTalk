"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

interface SearchFormProps {
  size?: "md" | "lg";
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

/** Search field that submits to the /search page. */
export function SearchForm({
  size = "md",
  placeholder = "Search phrases, situations, or words...",
  className,
  autoFocus,
}: SearchFormProps) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const inputId = useId();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const query = value.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  };

  return (
    <form role="search" onSubmit={onSubmit} className={cn("relative w-full", className)}>
      <label htmlFor={inputId} className="sr-only">
        Search phrases
      </label>
      <Search
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
          size === "lg" ? "left-5 size-5" : "left-3.5 size-4",
        )}
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-full border border-input bg-card text-foreground shadow-[0_1px_2px_rgb(52_52_52/0.04)] transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/90 focus:border-lavender focus:ring-4 focus:ring-lavender/20 [&::-webkit-search-cancel-button]:hidden",
          size === "lg" ? "h-14 pr-28 pl-13 text-base sm:h-16 sm:text-[17px]" : "h-10 pr-9 pl-10 text-sm",
        )}
      />
      {value && size === "md" && (
        <button
          type="button"
          onClick={() => setValue("")}
          className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
          aria-label="Clear search"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
      {size === "lg" && (
        <button
          type="submit"
          className="absolute top-1/2 right-2 inline-flex h-10 -translate-y-1/2 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/40 sm:h-12"
        >
          Search
        </button>
      )}
    </form>
  );
}
