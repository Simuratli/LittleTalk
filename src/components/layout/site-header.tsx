"use client";

import { CalendarHeart, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HEADER_NAV, isActivePath } from "@/components/navigation/nav-items";
import { SearchForm } from "@/components/search/search-form";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 sm:px-6 md:h-16 lg:px-8">
        <Link href="/" className="-ml-1 rounded-lg p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="LittleTalk home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {HEADER_NAV.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                  active && "bg-secondary text-secondary-foreground hover:bg-secondary",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {pathname !== "/search" && <SearchForm className="hidden w-64 lg:block xl:w-72" placeholder="Search phrases..." />}
          <Link
            href="/search"
            className="inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted lg:hidden"
            aria-label="Search phrases"
          >
            <Search className="size-5" aria-hidden="true" />
          </Link>
          <Link
            href="/daily"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted md:hidden",
              isActivePath(pathname, "/daily") && "bg-secondary text-secondary-foreground",
            )}
            aria-label="Daily phrase"
          >
            <CalendarHeart className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
