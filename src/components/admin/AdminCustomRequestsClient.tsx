"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { updateCustomRequestAction } from "@/modules/admin/actions";

export interface AdminCustomRequestItem {
  id: string;
  reference: string;
  name: string;
  phone: string;
  email: string | null;
  itemType: string | null;
  description: string;
  budgetRange: string | null;
  neededBy: string | null;
  status: "new" | "contacted" | "quoted" | "converted" | "declined" | "closed";
  adminNotes: string | null;
  referenceImagePublicIds?: string[] | null;
}

export function AdminCustomRequestsClient({
  items,
}: {
  items: AdminCustomRequestItem[];
}) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.adminNotes ?? ""]))
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpdate(id: string, status: "contacted" | "quoted" | "declined") {
    setBusyId(id);
    setError(null);
    try {
      await updateCustomRequestAction({ id, status, adminNotes: notes[id] });
      router.refresh();
    } catch {
      setError("Could not update custom request. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <p className="border border-dashed border-cotton-200 bg-cotton-100 p-6 text-ink-soft">
        No custom order requests yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder">
          {error}
        </p>
      )}
      {items.map((item) => (
        <div key={item.id} className="space-y-3 border border-cotton-200 bg-cotton-100 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="tabular-nums text-[0.8125rem] font-bold text-ink-soft">
                {item.reference} | {item.itemType ?? "Custom item"}
              </p>
              <h2 className="font-bold text-ink">{item.name}</h2>
              <p className="text-[0.875rem] text-ink-soft">
                {item.phone}
                {item.email ? ` | ${item.email}` : ""}
                {item.budgetRange ? ` | Budget: ${item.budgetRange}` : ""}
                {item.neededBy ? ` | Needed by: ${item.neededBy}` : ""}
              </p>
            </div>
            <StatusPill
              label={item.status}
              tone={
                item.status === "new"
                  ? "warn"
                  : item.status === "converted"
                    ? "success"
                    : item.status === "declined"
                      ? "danger"
                      : "neutral"
              }
            />
          </div>

          <p className="whitespace-pre-line border border-cotton-200 bg-cotton-50 p-3 text-[0.9375rem] text-ink">
            {item.description}
          </p>

          {item.referenceImagePublicIds && item.referenceImagePublicIds.length > 0 && (
            <div className="space-y-2">
              <p className="text-[0.8125rem] font-bold text-ink">
                Reference photos ({item.referenceImagePublicIds.length})
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {item.referenceImagePublicIds.map((ref, idx) => {
                  const imgUrl = `/api/admin/custom-requests/image?ref=${encodeURIComponent(ref)}`;
                  return (
                    <a
                      key={`${ref}-${idx}`}
                      href={imgUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden border border-cotton-200 bg-cotton-50 hover:border-indigo-vat"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={`Reference photo ${idx + 1} for ${item.reference}`}
                        className="aspect-square w-full object-cover"
                      />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label
                htmlFor={`cr-note-${item.id}`}
                className="text-[0.8125rem] font-bold text-ink"
              >
                Admin notes / quote details
              </label>
              <input
                id={`cr-note-${item.id}`}
                value={notes[item.id] ?? ""}
                onChange={(e) =>
                  setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                className="mt-1 min-h-[40px] w-full rounded-[2px] border border-cotton-200 bg-cotton-50 px-3 text-[0.875rem]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={busyId === item.id}
                onClick={() => handleUpdate(item.id, "contacted")}
              >
                Contacted
              </Button>
              <Button
                type="button"
                variant="primary"
                isLoading={busyId === item.id}
                onClick={() => handleUpdate(item.id, "quoted")}
              >
                Quoted
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={busyId === item.id}
                onClick={() => handleUpdate(item.id, "declined")}
              >
                Decline
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
