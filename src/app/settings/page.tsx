import type { Metadata } from "next";
import { ClientOnly } from "@/components/client-only";
import { PageHeader } from "@/components/layout/section-heading";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Voice, speed, translations, theme and installation settings for LittleTalk.",
};

function SettingsSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-64 animate-pulse rounded-3xl bg-muted" />
      ))}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <PageHeader title="Settings" description="Make LittleTalk sound and feel just right for your family." />
      <ClientOnly fallback={<SettingsSkeleton />}>
        <SettingsView />
      </ClientOnly>
    </div>
  );
}
