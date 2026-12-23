import { StitchDivider } from "@/components/ui/StitchDivider";

export function PolicyPage({
  title,
  summary,
  pendingNote,
}: {
  title: string;
  summary: string;
  pendingNote: string;
}) {
  return (
    <article className="site-container py-16 md:py-24">
      <div className="max-w-[68ch] space-y-6">
        <h1 className="type-h1 text-ink">{title}</h1>
        <p className="text-[1.125rem] text-ink-soft">{summary}</p>
        <StitchDivider />
        <p className="border border-dashed border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem] text-ink">
          {pendingNote}
        </p>
      </div>
    </article>
  );
}
