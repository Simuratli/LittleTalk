"use client";

import {
  AudioLines,
  Check,
  Download,
  Info,
  Languages,
  Monitor,
  Moon,
  MoreVertical,
  Palette,
  Share,
  Shield,
  Smartphone,
  SquarePlus,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { PlayButton } from "@/components/audio/play-button";
import { ConfirmAction } from "@/components/layout/confirm-action";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { categories } from "@/data/categories";
import { useSpeechSupported, useVoices } from "@/features/audio/use-audio-player";
import { getTotalPhraseCount } from "@/features/phrases/queries";
import { promptInstall, useInstallPrompt, useIsStandalone, usePlatform, type Platform } from "@/features/pwa/install";
import { accentLabel } from "@/lib/audio/voices";
import { cn } from "@/lib/utils";
import { useLibraryStore } from "@/stores/library-store";
import {
  DEFAULT_RATE,
  REPEAT_OPTIONS,
  SPEED_OPTIONS,
  type ThemePreference,
  useSettingsStore,
} from "@/stores/settings-store";

const AUTO_VOICE = "__auto__";
const PREVIEW_TEXT = "Let’s make some bubbles!";

function Section({
  id,
  icon: Icon,
  title,
  description,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
          <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-lg font-semibold text-foreground">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      <div className="mt-5 space-y-6">{children}</div>
    </section>
  );
}

function Field({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[15px] font-semibold text-foreground">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>}
      <div className="mt-2.5">{children}</div>
    </div>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode; icon?: LucideIcon }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-full flex-wrap gap-1 rounded-2xl bg-muted p-1 sm:inline-flex sm:w-auto">
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-10 min-w-12 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-none",
              active ? "bg-card text-foreground shadow-[0_1px_3px_rgb(52_52_52/0.12)]" : "hover:text-foreground",
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function AudioSettings() {
  const voices = useVoices();
  const supported = useSpeechSupported();
  const voiceId = useSettingsStore((state) => state.voiceId);
  const rate = useSettingsStore((state) => state.rate);
  const repeat = useSettingsStore((state) => state.repeat);
  const setVoiceId = useSettingsStore((state) => state.setVoiceId);
  const setRate = useSettingsStore((state) => state.setRate);
  const setRepeat = useSettingsStore((state) => state.setRepeat);
  const naturalVoice = useSettingsStore((state) => state.naturalVoice);
  const setNaturalVoice = useSettingsStore((state) => state.setNaturalVoice);
  const usingNatural = naturalVoice;
  const selectedExists = voiceId ? voices.some((voice) => voice.id === voiceId) : true;
  const automatic = voices[0];

  return (
    <Section
      id="audio"
      icon={AudioLines}
      title="Audio"
      description="Choose how phrases sound."
    >
      <Field
          label="Voice type"
          hint={
            usingNatural
              ? "A warm, human-like voice recorded for every phrase. Sounds the same on every device and works offline once played."
              : "Your device’s built-in voice. Quality depends on your browser and operating system."
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              label="Voice type"
              value={naturalVoice ? "natural" : "device"}
              onChange={(value) => setNaturalVoice(value === "natural")}
              options={[
                { value: "natural", label: "Natural voice" },
                { value: "device", label: "Device voice" },
              ]}
            />
            {usingNatural && <PlayButton phraseId="lets-make-some-bubbles" id="settings-preview-natural" text={PREVIEW_TEXT} size="md" />}
          </div>
        </Field>

      {!supported && (
        <p className="rounded-2xl bg-tint-rose px-4 py-3 text-sm text-ink-rose">
          This browser can’t play speech. Try the latest Chrome, Edge or Safari.
        </p>
      )}

      <Field
        label="Device voice"
        htmlFor="voice-select"
        hint={
          voices.length === 0 && supported
            ? "Looking for English voices on this device…"
            : usingNatural
              ? "Used offline, or if the natural voice is unavailable."
              : "Voices marked “Natural” usually sound the warmest."
        }
      >
        <div className="flex items-center gap-2">
          <Select
            value={voiceId && selectedExists ? voiceId : AUTO_VOICE}
            onValueChange={(value) => setVoiceId(value === AUTO_VOICE ? null : value)}
            disabled={voices.length === 0}
          >
            <SelectTrigger id="voice-select" className="h-11! w-full min-w-0 flex-1 rounded-xl bg-background px-3.5 text-[15px] sm:max-w-md">
              <SelectValue placeholder="Automatic" />
            </SelectTrigger>
            <SelectContent className="max-h-80 rounded-xl">
              <SelectItem value={AUTO_VOICE} className="py-2">
                Automatic{automatic ? ` (${automatic.name})` : " (best available)"}
              </SelectItem>
              {voices.map((voice) => (
                <SelectItem key={voice.id} value={voice.id} className="py-2">
                  <span className="truncate">{voice.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {accentLabel(voice.lang)}
                    {voice.quality === "natural" ? " · Natural" : voice.quality === "enhanced" ? " · Enhanced" : ""}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!usingNatural && <PlayButton phraseId="lets-make-some-bubbles" id="settings-preview" text={PREVIEW_TEXT} size="md" />}
        </div>
      </Field>

      <Field label="Speaking speed" hint="Slightly slower than normal speech is easiest to follow and repeat.">
        <Segmented
          label="Speaking speed"
          value={rate}
          onChange={setRate}
          options={SPEED_OPTIONS.map((speed) => ({
            value: speed,
            label: speed === DEFAULT_RATE ? `${speed}× · default` : `${speed}×`,
          }))}
        />
      </Field>

      <Field label="Repeat each phrase" hint="Hearing a phrase twice in a row helps it stick.">
        <Segmented
          label="Repeat count"
          value={repeat}
          onChange={setRepeat}
          options={REPEAT_OPTIONS.map((count) => ({
            value: count,
            label: count === 1 ? "Once" : count === 2 ? "Twice" : `${count} times`,
          }))}
        />
      </Field>

      <details className={cn("group rounded-2xl bg-muted px-4 py-3 text-sm", usingNatural && "hidden")}>
        <summary className="cursor-pointer font-semibold text-foreground marker:text-muted-foreground">
          How to get a more natural voice
        </summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">Microsoft Edge</span> offers “Natural” online voices (e.g. Ava,
            Jenny, Aria) — among the most lifelike browser voices.
          </li>
          <li>
            <span className="font-medium text-foreground">iPhone, iPad & Mac</span>: download an “Enhanced” or “Premium”
            voice in Settings → Accessibility → Spoken Content → Voices → English, then pick it here.
          </li>
          <li>
            <span className="font-medium text-foreground">Android</span>: install “Speech Services by Google” and choose
            an English (US) voice in your text-to-speech settings.
          </li>
        </ul>
      </details>
    </Section>
  );
}

function TranslationSettings() {
  const showTranslations = useSettingsStore((state) => state.showTranslations);
  const setShowTranslations = useSettingsStore((state) => state.setShowTranslations);

  return (
    <Section id="translation" icon={Languages} title="Translation">
      <Field label="Translation language" hint="More languages are on the way.">
        <div
          role="radiogroup"
          aria-label="Translation language"
          className="flex items-center justify-between rounded-2xl border border-lavender/50 bg-secondary/60 px-4 py-3"
        >
          <span role="radio" aria-checked="true" className="text-[15px] font-medium text-foreground">
            Azerbaijani <span className="text-muted-foreground">· Azərbaycan dili</span>
          </span>
          <Check className="size-5 text-primary" aria-hidden="true" />
        </div>
      </Field>
      <div className="flex items-start justify-between gap-4">
        <div>
          <label htmlFor="show-translations" className="block text-[15px] font-semibold text-foreground">
            Show translations
          </label>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Turn off to practice: translations are blurred until you tap or hover over them.
          </p>
        </div>
        <Switch id="show-translations" checked={showTranslations} onCheckedChange={setShowTranslations} />
      </div>
    </Section>
  );
}

function AppearanceSettings() {
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);
  return (
    <Section id="appearance" icon={Palette} title="Appearance">
      <Field label="Theme">
        <Segmented<ThemePreference>
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={[
            { value: "system", label: "System", icon: Monitor },
            { value: "light", label: "Light", icon: Sun },
            { value: "dark", label: "Dark", icon: Moon },
          ]}
        />
      </Field>
    </Section>
  );
}

const INSTALL_STEPS: Record<Platform, { title: string; steps: ReactNode[] }> = {
  ios: {
    title: "iPhone & iPad (Safari)",
    steps: [
      <>
        Tap the <Share className="inline size-4 align-text-bottom" aria-label="Share" /> Share button.
      </>,
      <>
        Scroll down and tap <SquarePlus className="inline size-4 align-text-bottom" aria-hidden="true" />{" "}
        <strong>Add to Home Screen</strong>.
      </>,
      <>
        Tap <strong>Add</strong>. LittleTalk opens full-screen, like an app.
      </>,
    ],
  },
  android: {
    title: "Android (Chrome)",
    steps: [
      <>
        Tap the <MoreVertical className="inline size-4 align-text-bottom" aria-label="menu" /> menu in the top corner.
      </>,
      <>
        Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
      </>,
      <>Confirm, then open LittleTalk from your home screen.</>,
    ],
  },
  desktop: {
    title: "Computer (Chrome or Edge)",
    steps: [
      <>
        Click the <Download className="inline size-4 align-text-bottom" aria-hidden="true" /> install icon at the right
        of the address bar.
      </>,
      <>
        Choose <strong>Install</strong>. LittleTalk gets its own window and works offline.
      </>,
    ],
  },
};

function InstallSettings() {
  const installPrompt = useInstallPrompt();
  const standalone = useIsStandalone();
  const platform = usePlatform();
  const order: Platform[] = [platform, ...(["ios", "android", "desktop"] as Platform[]).filter((p) => p !== platform)];

  return (
    <Section
      id="install"
      icon={Smartphone}
      title="Install LittleTalk"
      description="Add LittleTalk to your home screen for one-tap access. It works offline once installed."
    >
      {standalone ? (
        <p className="flex items-center gap-2 rounded-2xl bg-tint-sage px-4 py-3 text-[15px] font-medium text-ink-sage">
          <Check className="size-5" aria-hidden="true" /> You’re using the installed app.
        </p>
      ) : (
        <>
          {installPrompt && (
            <button
              type="button"
              onClick={async () => {
                const outcome = await promptInstall();
                if (outcome === "accepted") toast.success("LittleTalk installed");
              }}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Download className="size-5" aria-hidden="true" />
              Install LittleTalk
            </button>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {order.map((key, index) => (
              <div
                key={key}
                className={cn(
                  "rounded-2xl border border-border p-4",
                  index === 0 && "border-lavender/50 bg-secondary/40 sm:col-span-2",
                )}
              >
                <p className="text-sm font-semibold text-foreground">
                  {INSTALL_STEPS[key].title}
                  {index === 0 && <span className="ml-2 text-xs font-medium text-primary">This device</span>}
                </p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                  {INSTALL_STEPS[key].steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

function DataSettings() {
  const favorites = useLibraryStore((state) => state.favorites.length);
  const history = useLibraryStore((state) => state.recentlyViewed.length + state.recentlyPlayed.length);
  const clearFavorites = useLibraryStore((state) => state.clearFavorites);
  const clearRecents = useLibraryStore((state) => state.clearRecents);
  const resetSettings = useSettingsStore((state) => state.reset);

  return (
    <Section id="data" icon={Shield} title="Your data" description="Everything is stored only on this device.">
      <ul className="divide-y divide-border rounded-2xl border border-border">
        <li className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-[15px]">
            Favorites <span className="text-muted-foreground">· {favorites}</span>
          </span>
          <ConfirmAction
            label="Clear"
            disabled={favorites === 0}
            title="Remove all favorites?"
            description="This removes every saved phrase from this device. This can’t be undone."
            onConfirm={() => {
              clearFavorites();
              toast("Favorites cleared");
            }}
          />
        </li>
        <li className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-[15px]">
            Viewing & listening history <span className="text-muted-foreground">· {history}</span>
          </span>
          <ConfirmAction
            label="Clear"
            disabled={history === 0}
            title="Clear your history?"
            description="Recently viewed and recently played phrases will be removed. Your favorites stay."
            onConfirm={() => {
              clearRecents();
              toast("History cleared");
            }}
          />
        </li>
        <li className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="text-[15px]">Settings</span>
          <ConfirmAction
            label="Reset"
            confirmLabel="Reset"
            title="Reset all settings?"
            description="Voice, speed, repeat, translation and theme preferences go back to their defaults."
            onConfirm={() => {
              resetSettings();
              toast("Settings reset");
            }}
          />
        </li>
      </ul>
    </Section>
  );
}

function AboutAndPrivacy() {
  return (
    <>
      <Section id="about" icon={Info} title="About LittleTalk">
        <div className="space-y-3 text-[15px] leading-relaxed text-foreground/90">
          <p>
            LittleTalk is an everyday English companion for parents who want to speak English naturally with their
            children at home. Instead of grammar lessons, it gives you the real, spontaneous phrases native-speaking
            parents use — for getting dressed, bath time, the playground, bedtime and everything in between.
          </p>
          <p>
            The library has <strong>{getTotalPhraseCount()} phrases</strong> across{" "}
            <strong>{categories.length} everyday situations</strong>, written in natural American English with
            Azerbaijani translations, usage notes and alternatives.
          </p>
          <p className="text-sm text-muted-foreground">Real English for Real Moments. · Version 1.0</p>
        </div>
      </Section>

      <Section id="privacy" icon={Shield} title="Privacy">
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-foreground/90">
          <li>No account, no sign-up, no ads and no tracking.</li>
          <li>Favorites, history and settings are saved only in this browser’s local storage. Clearing your browser data removes them.</li>
          <li>
            Natural-voice recordings are part of the app — playing them sends nothing anywhere. The device voice
            uses your browser’s speech engine; some online voices (such as Google or Microsoft “Natural” voices) send
            the phrase text to that provider to generate speech.
          </li>
          <li>The phrase library is stored on your device for offline use after your first visit.</li>
        </ul>
      </Section>
    </>
  );
}

export function SettingsView() {
  // Sections render after hydration, so honor deep links like /settings#install manually.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div className="space-y-5">
      <AudioSettings />
      <TranslationSettings />
      <AppearanceSettings />
      <InstallSettings />
      <DataSettings />
      <AboutAndPrivacy />
    </div>
  );
}
