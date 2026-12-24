"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  archiveProductAction,
  deleteProductAction,
} from "@/modules/admin/actions";

export function DeleteProductButton({
  productId,
  productName,
  redirectAfter = false,
  compact = false,
}: {
  productId: string;
  productName: string;
  redirectAfter?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hasOrders, setHasOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (busy) return;
    setBusy(true);
    setError(null);
    setHasOrders(false);
    try {
      const res = await deleteProductAction(productId);
      if (!res.ok) {
        setError(res.error ?? "Could not delete product.");
        setHasOrders(Boolean(res.hasOrders));
        return;
      }
      setOpen(false);
      if (redirectAfter) {
        router.push("/admin/products");
      } else {
        router.refresh();
      }
    } catch {
      setError("Could not delete product right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleArchiveInstead() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await archiveProductAction(productId);
      setOpen(false);
      if (redirectAfter) {
        router.push("/admin/products");
      } else {
        router.refresh();
      }
    } catch {
      setError("Could not archive product. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setError(null);
          setHasOrders(false);
          setOpen(true);
        }}
        className={
          compact
            ? "inline-flex min-h-[36px] items-center rounded-[4px] border border-madder/40 bg-cotton-50 px-3 text-[0.8125rem] font-bold text-madder hover:bg-madder/10"
            : "inline-flex min-h-[44px] items-center rounded-[4px] border border-madder/40 bg-cotton-50 px-4 text-[0.875rem] font-bold text-madder hover:bg-madder/10"
        }
      >
        Delete
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`del-product-title-${productId}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          onClick={() => {
            if (!busy) setOpen(false);
          }}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-[4px] border border-cotton-200 bg-cotton-50 p-6 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id={`del-product-title-${productId}`}
              className="type-h3 text-ink"
            >
              Delete &ldquo;{productName}&rdquo;?
            </h2>

            <div className="space-y-2 text-[0.9375rem] text-ink-soft">
              <p>
                This will <strong className="text-ink">permanently delete</strong>{" "}
                the product, its colour variants, option values, and any product
                images that are not shared with other products.
              </p>
              <p className="text-[0.875rem]">
                Products linked to existing orders cannot be permanently deleted
                and should be archived instead so order history stays intact.
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="border border-madder/40 bg-cotton-100 p-3 text-[0.875rem] text-madder"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              {hasOrders ? (
                <Button
                  type="button"
                  variant="primary"
                  isLoading={busy}
                  onClick={handleArchiveInstead}
                >
                  Archive instead
                </Button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleConfirmDelete}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-madder px-5 text-[0.875rem] font-bold text-cotton-50 hover:bg-madder/90 disabled:opacity-60"
                >
                  {busy ? "Deleting..." : "Delete permanently"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
