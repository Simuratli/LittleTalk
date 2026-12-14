import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-10 text-center sm:py-14",
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
        <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-foreground sm:text-lg">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground sm:text-[15px]">{description}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
