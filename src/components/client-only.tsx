"use client";

import { Suspense, use, type ReactNode } from "react";
import { browser } from "react-dom";

function BrowserGate({ children }: { children: ReactNode }) {
  use(browser("Reads favorites, history or preferences stored on this device."));
  return children;
}

/**
 * Renders `children` only in the browser. Used for UI that depends on
 * localStorage (favorites, recents, preferences) or the current date, so the
 * prerendered HTML never disagrees with the first client render.
 */
export function ClientOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <BrowserGate>{children}</BrowserGate>
    </Suspense>
  );
}
