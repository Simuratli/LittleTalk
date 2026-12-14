import { getHighlightSegments } from "@/lib/search/highlight";

/** Renders text with search matches wrapped in <mark>. */
export function Highlight({ text, query }: { text: string; query?: string }) {
  if (!query?.trim()) return <>{text}</>;
  const segments = getHighlightSegments(text, query);
  return (
    <>
      {segments.map((segment, i) =>
        segment.match ? (
          <mark key={i} className="rounded-[4px] bg-peach/60 px-0.5 text-inherit dark:bg-peach/30">
            {segment.text}
          </mark>
        ) : (
          <span key={i}>{segment.text}</span>
        ),
      )}
    </>
  );
}
