"use client";

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  label?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 10,
  onChange,
  label = "Quantity",
}: QuantityStepperProps) {
  const safeMax = Math.max(min, max);
  const canDecrease = value > min;
  const canIncrease = value < safeMax;

  function commitRaw(raw: string) {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    onChange(Math.max(min, Math.min(safeMax, parsed)));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="product-quantity-input"
        className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink"
      >
        {label}
      </label>
      <div className="inline-flex w-fit items-center rounded-[2px] border border-cotton-200 bg-cotton-50">
        <button
          type="button"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={!canDecrease}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[1.125rem] font-bold text-ink hover:bg-cotton-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          -
        </button>
        <input
          id="product-quantity-input"
          type="number"
          inputMode="numeric"
          min={min}
          max={safeMax}
          value={value}
          aria-label={label}
          onChange={(e) => commitRaw(e.target.value)}
          onBlur={(e) => {
            const parsed = parseInt(e.target.value, 10);
            if (Number.isNaN(parsed) || parsed < min) onChange(min);
            else if (parsed > safeMax) onChange(safeMax);
          }}
          className="tabular-nums min-h-[44px] w-[54px] border-x border-cotton-200 bg-cotton-50 text-center text-[0.9375rem] font-bold text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={!canIncrease}
          onClick={() => onChange(Math.min(safeMax, value + 1))}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[1.125rem] font-bold text-ink hover:bg-cotton-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
