export type AvailabilityState = "in_stock" | "made_to_order" | "sold_out";

const LABELS: Record<AvailabilityState, string> = {
  in_stock: "In stock",
  made_to_order: "Made to order",
  sold_out: "Sold out",
};

const STYLES: Record<AvailabilityState, string> = {
  in_stock: "text-pistachio border-pistachio/40 bg-cotton-50",
  made_to_order: "text-indigo-vat border-indigo-vat/30 bg-cotton-50",
  sold_out: "text-madder border-madder/40 bg-cotton-50",
};

export function StockBadge({
  availability,
  leadTimeDays,
}: {
  availability: AvailabilityState;
  leadTimeDays?: number | null;
}) {
  const suffix =
    availability === "made_to_order" && leadTimeDays
      ? ` (${leadTimeDays} days)`
      : "";

  return (
    <span
      className={`inline-block rounded-[2px] border px-2 py-0.5 text-[0.8125rem] font-bold ${STYLES[availability]}`}
    >
      {LABELS[availability]}
      {suffix}
    </span>
  );
}
