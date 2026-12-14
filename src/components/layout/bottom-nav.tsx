"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BOTTOM_NAV, isActivePath } from "@/components/navigation/nav-items";
import { cn } from "@/lib/utils";

/** Thumb-friendly navigation for phones and small tablets. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-4">
        {BOTTOM_NAV.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none"
              >
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full text-muted-foreground transition-colors group-focus-visible:ring-3 group-focus-visible:ring-ring/50 group-active:scale-95",
                    active && "bg-secondary text-secondary-foreground",
                  )}
                >
                  <Icon className="size-[21px]" strokeWidth={active ? 2.2 : 1.9} aria-hidden="true" />
                </span>
                <span className={cn("text-muted-foreground", active && "font-semibold text-foreground")}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
