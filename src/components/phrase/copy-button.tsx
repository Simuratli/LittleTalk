"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / insecure contexts.
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      textarea.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function CopyButton({
  text,
  className,
  withLabel,
}: {
  text: string;
  className?: string;
  withLabel?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      toast.success("Copied to clipboard", { id: "copy", description: text });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } else {
      toast.error("Couldn’t copy. Try selecting the text instead.", { id: "copy" });
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Copy “${text}”`}
      className={cn(
        "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-95",
        withLabel && "px-4",
        className,
      )}
    >
      {copied ? (
        <Check className="size-[18px] text-ink-sage" strokeWidth={2.25} aria-hidden="true" />
      ) : (
        <Copy className="size-[17px]" strokeWidth={2} aria-hidden="true" />
      )}
      {withLabel && <span>{copied ? "Copied" : "Copy"}</span>}
    </button>
  );
}
