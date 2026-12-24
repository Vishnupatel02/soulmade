"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormFields";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { updateSiteSettingsAction } from "@/modules/admin/actions";
import type { PublicSiteSettings } from "@/modules/catalog/queries";

export function AdminSettingsForm({ settings }: { settings: PublicSiteSettings }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await updateSiteSettingsAction(new FormData(e.currentTarget));
      if (!res.ok) {
        setError(res.error ?? "Could not save settings.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-[72ch] space-y-6 border border-cotton-200 bg-cotton-100 p-6"
    >
      {error && (
        <p role="alert" className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="border border-pistachio/40 bg-cotton-50 p-3 text-[0.875rem] font-bold text-pistachio">
          Settings saved.
        </p>
      )}

      <section className="space-y-4">
        <h2 className="type-h3 text-ink">Brand and contact details</h2>
        <TextField
          id="st-name"
          name="storeName"
          label="Store / brand name"
          defaultValue={settings.storeName ?? ""}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="st-email"
            name="contactEmail"
            label="Public contact & notification email"
            type="email"
            defaultValue={settings.contactEmail ?? ""}
          />
          <TextField
            id="st-phone"
            name="contactPhone"
            label="Public phone number"
            type="tel"
            defaultValue={settings.contactPhone ?? ""}
          />
        </div>
        <TextField
          id="st-wa"
          name="whatsappNumber"
          label="WhatsApp business number (optional)"
          helperText="Leave blank until you have a real number. Enables the WhatsApp button on product enquiries."
          defaultValue={settings.whatsappNumber ?? ""}
        />
        <TextField
          id="st-announce"
          name="announcement"
          label="Top announcement bar (optional)"
          defaultValue={settings.announcement ?? ""}
        />
        <TextArea
          id="st-addr"
          name="businessAddress"
          label="Business address / shipping origin (optional)"
          rows={3}
          defaultValue={settings.businessAddress ?? ""}
        />
        <TextField
          id="st-gst"
          name="gstNumber"
          label="GST number (optional)"
          defaultValue={settings.gstNumber ?? ""}
        />
      </section>

      <StitchDivider />

      <section className="space-y-4">
        <h2 className="type-h3 text-ink">Shipping and checkout</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            id="st-ship"
            name="shippingFlatRupees"
            label="Flat shipping (INR)"
            type="number"
            min="0"
            step="0.01"
            defaultValue={(settings.shippingFlatPaise / 100).toString()}
          />
          <TextField
            id="st-free"
            name="freeShippingThresholdRupees"
            label="Free shipping above INR"
            type="number"
            min="0"
            step="0.01"
            defaultValue={
              settings.freeShippingThresholdPaise !== null
                ? (settings.freeShippingThresholdPaise / 100).toString()
                : ""
            }
          />
          <TextField
            id="st-lead"
            name="defaultLeadTimeDays"
            label="Default lead time (days)"
            type="number"
            min="0"
            defaultValue={settings.defaultLeadTimeDays ?? ""}
          />
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2 text-[0.9375rem] font-bold">
            <input
              type="checkbox"
              name="localPickupEnabled"
              defaultChecked={settings.localPickupEnabled}
            />
            Allow local pickup
          </label>
          <label className="inline-flex items-center gap-2 text-[0.9375rem] font-bold">
            <input
              type="checkbox"
              name="codEnabled"
              defaultChecked={settings.codEnabled}
            />
            Allow cash on delivery
          </label>
        </div>
      </section>

      <StitchDivider />

      <section className="space-y-4">
        <h2 className="type-h3 text-ink">UPI payment details</h2>
        <p className="text-[0.875rem] text-ink-soft">
          Used to generate UPI payment intents on checkout confirmation. Leave
          blank until you enter your real merchant UPI ID. Orders are never
          auto-marked paid.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="st-upi-id"
            name="upiId"
            label="Merchant UPI ID"
            placeholder="yourname@okaxis"
            defaultValue={settings.upiId ?? ""}
          />
          <TextField
            id="st-upi-name"
            name="upiPayeeName"
            label="UPI payee name"
            placeholder="soulmade handcrafted gifts"
            defaultValue={settings.upiPayeeName ?? ""}
          />
        </div>
      </section>

      <StitchDivider />

      <section className="space-y-4">
        <h2 className="type-h3 text-ink">Meesho sales channel</h2>
        <TextField
          id="st-meesho"
          name="meeshoShopUrl"
          label="Meesho shop URL (optional, https:// only)"
          placeholder="https://www.meesho.com/..."
          helperText="Leave empty until your real Meesho shop is live. Inventory is not auto-synced."
          defaultValue={settings.meeshoShopUrl ?? ""}
        />
        <label className="inline-flex items-center gap-2 text-[0.9375rem] font-bold">
          <input
            type="checkbox"
            name="meeshoSectionEnabled"
            defaultChecked={settings.meeshoSectionEnabled}
          />
          Show Meesho section on homepage
        </label>
      </section>

      <Button type="submit" variant="primary" isLoading={saving}>
        Save settings
      </Button>
    </form>
  );
}
