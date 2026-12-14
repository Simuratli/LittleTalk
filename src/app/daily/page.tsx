import type { Metadata } from "next";
import { DailyPhraseCard } from "@/components/daily-phrase/daily-phrase-card";
import { PastDailyPhrases } from "@/components/daily-phrase/past-daily-phrases";
import { PageHeader, SectionHeading } from "@/components/layout/section-heading";

export const metadata: Metadata = {
  title: "Daily Phrase",
  description: "One useful English phrase to try with your child today.",
};

export default function DailyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <PageHeader
        title="Daily Phrase"
        description="One useful phrase to try with your little one today. A new one arrives every morning."
      />
      <DailyPhraseCard variant="hero" />
      <section className="mt-12" aria-labelledby="past-heading">
        <SectionHeading id="past-heading" title="Earlier this week" description="Missed a day? Catch up here." />
        <PastDailyPhrases />
      </section>
    </div>
  );
}
