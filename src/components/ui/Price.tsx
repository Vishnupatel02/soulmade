import { formatPaise } from "@/lib/money";

export function Price({
  paise,
  className = "",
}: {
  paise: number;
  className?: string;
}) {
  return (
    <span className={`tabular-nums text-ink ${className}`}>
      {formatPaise(paise)}
    </span>
  );
}
