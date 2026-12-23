type StatusTone = "neutral" | "success" | "warn" | "danger" | "indigo";

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "border-cotton-200 bg-cotton-100 text-ink",
  success: "border-pistachio/40 bg-cotton-50 text-pistachio",
  warn: "border-marigold/60 bg-cotton-50 text-ink",
  danger: "border-madder/40 bg-cotton-50 text-madder",
  indigo: "border-indigo-vat/30 bg-cotton-50 text-indigo-vat",
};

export function StatusPill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: StatusTone;
}) {
  return (
    <span
      className={`inline-block rounded-[2px] border px-2 py-0.5 text-[0.8125rem] font-bold ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
