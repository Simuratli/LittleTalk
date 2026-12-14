"use client";

import { ClientOnly } from "@/components/client-only";
import { PhraseRow } from "@/components/phrase/phrase-row";
import { getPreviousDailyPhrases } from "@/features/daily-phrase/daily-phrase";
import { useToday } from "@/features/daily-phrase/use-today";

const dayFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" });

function PastList() {
  const today = useToday();
  const previous = getPreviousDailyPhrases(today, 6);
  return (
    <div className="space-y-2">
      {previous.map(({ date, phrase }, index) => (
        <PhraseRow
          key={phrase.id + date.toDateString()}
          phrase={phrase}
          meta={index === 0 ? `Yesterday · ${dayFormat.format(date)}` : dayFormat.format(date)}
        />
      ))}
    </div>
  );
}

export function PastDailyPhrases() {
  return (
    <ClientOnly
      fallback={
        <div className="space-y-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[84px] animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      }
    >
      <PastList />
    </ClientOnly>
  );
}
