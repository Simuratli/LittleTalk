import { Compass } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/layout/empty-state";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-12 sm:px-6">
      <EmptyState
        icon={Compass}
        title="Oops, this page wandered off"
        description="We couldn’t find what you were looking for. Let’s get you back to the phrases."
      >
        <Link
          href="/"
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Go home
        </Link>
        <Link
          href="/categories"
          className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary/80"
        >
          Browse categories
        </Link>
      </EmptyState>
    </div>
  );
}
