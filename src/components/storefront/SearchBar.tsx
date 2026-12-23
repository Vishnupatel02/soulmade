"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function SearchBar({
  initialQuery = "",
  placeholder = "Search bouquets, flower gifts, resin art, photo frames...",
  className = "",
}: {
  initialQuery?: string;
  placeholder?: string;
  className?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);

  function submitQuery(next: string) {
    const trimmed = next.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitQuery(value);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Product search"
      className={`flex w-full items-stretch gap-2 ${className}`}
    >
      <div className="relative flex-1">
        <label htmlFor="site-search-input" className="sr-only">
          Search products
        </label>
        <input
          id="site-search-input"
          name="q"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="min-h-[46px] w-full rounded-[4px] border border-cotton-200 bg-cotton-50 px-4 pr-16 text-[0.9375rem] text-ink placeholder:text-ink-soft/75"
        />
        {value.trim().length > 0 && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              submitQuery("");
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] px-2 text-[0.8125rem] font-bold text-ink-soft hover:text-ink underline underline-offset-4"
          >
            Clear
          </button>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-[4px] bg-indigo-vat px-4 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover sm:px-5"
      >
        Search
      </button>
    </form>
  );
}
