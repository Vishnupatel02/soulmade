"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import {
  rejectUpiAttemptAction,
  verifyUpiAttemptAction,
} from "@/modules/admin/actions";

export interface PendingAttemptItem {
  id: string;
  attemptReference: string;
  contactName: string;
  contactPhone: string;
  totalPaise: number;
  upiApp: string;
  upiReference: string | null;
  itemCount: number;
  createdAt: string;
}

export function AdminPaymentAttemptsClient({
  attempts,
}: {
  attempts: PendingAttemptItem[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (attempts.length === 0) return null;

  return (
    <section className="space-y-3 border border-marigold/50 bg-cotton-100 p-5">
      <h2 className="type-h3 text-ink">
        Pending UPI verification ({attempts.length})
      </h2>
      <p className="text-[0.875rem] text-ink-soft">
        These are checkout attempts only. No confirmed order or stock deduction
        happens until you verify payment in your UPI app and click Verify.
      </p>

      {error && (
        <p role="alert" className="text-[0.875rem] text-madder">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {attempts.map((a) => (
          <div
            key={a.id}
            className="flex flex-col gap-3 border border-cotton-200 bg-cotton-50 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1 text-[0.875rem]">
              <p className="tabular-nums font-bold text-ink">
                {a.attemptReference} · <Price paise={a.totalPaise} />
              </p>
              <p className="text-ink-soft">
                {a.contactName} ({a.contactPhone}) · {a.itemCount} item(s) · App: {a.upiApp}
              </p>
              {a.upiReference && (
                <p className="tabular-nums text-ink">
                  Submitted UTR: <strong>{a.upiReference}</strong>
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="primary"
                isLoading={busyId === a.id}
                onClick={async () => {
                  setBusyId(a.id);
                  setError(null);
                  try {
                    const res = await verifyUpiAttemptAction(a.id);
                    if (!res.ok) {
                      setError(res.error);
                      return;
                    }
                    router.refresh();
                  } catch {
                    setError("Could not reach the server. Please try again.");
                  } finally {
                    setBusyId(null);
                  }
                }}
              >
                Verify &amp; create order
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={busyId === a.id}
                onClick={async () => {
                  if (!confirm(`Reject attempt ${a.attemptReference}?`)) return;
                  setBusyId(a.id);
                  setError(null);
                  try {
                    await rejectUpiAttemptAction(a.id);
                    router.refresh();
                  } catch {
                    setError("Could not reject attempt. Please try again.");
                  } finally {
                    setBusyId(null);
                  }
                }}
              >
                Reject
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
