"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { adjustStockAction } from "@/modules/admin/actions";

export function AdminInventoryClient({
  rows,
}: {
  rows: Array<{
    id: string;
    name: string;
    availability: string;
    stockQuantity: number;
  }>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(rows.map((r) => [r.id, String(r.stockQuantity)]))
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder">
          {error}
        </p>
      )}
    <div className="overflow-x-auto border border-cotton-200 bg-cotton-50">
      <table className="w-full text-left text-[0.875rem]">
        <thead className="border-b border-cotton-200 bg-cotton-100">
          <tr>
            <th className="px-4 py-3 font-bold">Product</th>
            <th className="px-4 py-3 font-bold">Availability</th>
            <th className="px-4 py-3 font-bold">Quantity</th>
            <th className="px-4 py-3 font-bold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cotton-200">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-ink-soft">
                No products found.
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-bold">{r.name}</td>
                <td className="px-4 py-3 text-ink-soft">{r.availability}</td>
                <td className="px-4 py-3">
                  <input
                    id={`stock-${r.id}`}
                    name={`stock-${r.id}`}
                    aria-label={`Stock quantity for ${r.name}`}
                    type="number"
                    min="0"
                    value={values[r.id] ?? "0"}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [r.id]: e.target.value }))
                    }
                    className="tabular-nums min-h-[38px] w-24 rounded-[2px] border border-cotton-200 bg-cotton-50 px-2"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="secondary"
                      isLoading={busyId === r.id}
                      onClick={async () => {
                        setBusyId(r.id);
                        setError(null);
                        setSavedId(null);
                        try {
                          await adjustStockAction(r.id, Number(values[r.id] ?? 0));
                          setSavedId(r.id);
                          router.refresh();
                        } catch {
                          setError("Could not update stock. Please try again.");
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      Update stock
                    </Button>
                    {savedId === r.id && (
                      <span role="status" className="text-[0.8125rem] font-bold text-pistachio">
                        Saved
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    </div>
  );
}
