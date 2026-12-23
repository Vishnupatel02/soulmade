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
  const canDecrease = value > min;
  const canIncrease = value < max;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[0.8125rem] font-bold tracking-[0.01em] text-ink">
        {label}
      </span>
      <div className="inline-flex w-fit items-center rounded-[2px] border border-cotton-200 bg-cotton-50">
        <button
          type="button"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={!canDecrease}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-ink hover:bg-cotton-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          -
        </button>
        <output
          aria-live="polite"
          className="tabular-nums min-w-[40px] text-center text-[0.9375rem] font-bold text-ink"
        >
          {value}
        </output>
        <button
          type="button"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={!canIncrease}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-ink hover:bg-cotton-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
