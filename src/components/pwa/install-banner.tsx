"use client";

import { Download, X } from "lucide-react";
import { useState } from "react";
import { ClientOnly } from "@/components/client-only";
import { LogoMark } from "@/components/layout/logo";
import { promptInstall, useInstallPrompt, useIsStandalone } from "@/features/pwa/install";
import { readFlag, STORAGE_KEYS, writeFlag } from "@/lib/storage/local-storage";

function Banner() {
  const installPrompt = useInstallPrompt();
  const standalone = useIsStandalone();
  const [dismissed, setDismissed] = useState(() => readFlag(STORAGE_KEYS.installDismissed));

  if (!installPrompt || standalone || dismissed) return null;

  const dismiss = () => {
    writeFlag(STORAGE_KEYS.installDismissed, true);
    setDismissed(true);
  };

  return (
    <div className="flex animate-fade-up items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-2 sm:gap-4 sm:p-4">
      <LogoMark className="size-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground sm:text-[15px]">Install LittleTalk</p>
        <p className="text-[13px] text-muted-foreground sm:text-sm">One tap from your home screen, even offline.</p>
      </div>
      <button
        type="button"
        onClick={() => promptInstall()}
        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        <Download className="size-4" aria-hidden="true" />
        Install
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss install suggestion"
        className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Subtle install suggestion, shown only when the browser offers installation. */
export function InstallBanner() {
  return (
    <ClientOnly>
      <Banner />
    </ClientOnly>
  );
}
