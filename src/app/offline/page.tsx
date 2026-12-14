import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";

export const metadata: Metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-12 sm:px-6">
      <EmptyState
        icon={WifiOff}
        title="You’re offline"
        description="This page hasn’t been saved on your device yet. Your phrases, categories and favorites are still available."
      >
        <Link
          href="/"
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Go home
        </Link>
        <Link
          href="/favorites"
          className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80"
        >
          My favorites
        </Link>
      </EmptyState>
    </div>
  );
}
