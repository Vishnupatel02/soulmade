"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  SelectField,
  TextArea,
  TextField,
} from "@/components/ui/FormFields";
import { submitCustomRequestAction } from "@/modules/custom-requests/server";
import { CONFIRMED_CATEGORIES } from "@/lib/site";

const ITEM_OPTIONS = CONFIRMED_CATEGORIES.map((c) => ({
  value: c.name,
  label: c.name,
}));

export function CustomOrderForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [itemType, setItemType] = useState<string>(ITEM_OPTIONS[0]?.value ?? "Flower bouquets");
  const [description, setDescription] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await submitCustomRequestAction({
      name,
      phone,
      email,
      itemType,
      description,
      budgetRange,
      neededBy,
      website,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setReference(res.reference);
  }

  if (reference) {
    return (
      <div className="max-w-[60ch] space-y-3 border border-pistachio/40 bg-cotton-100 p-6">
        <p className="font-bold text-pistachio">Custom request submitted</p>
        <p className="text-ink">
          Your reference number is{" "}
          <strong className="tabular-nums">{reference}</strong>. The maker will
          review your request and contact you to confirm yarn colours, timeline,
          and price.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-[64ch] space-y-5 border border-cotton-200 bg-cotton-100 p-6"
    >
      {error && (
        <p
          role="alert"
          className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
        >
          {error}
        </p>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="cr-website">Website</label>
        <input
          id="cr-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <TextField
        id="cr-name"
        label="Your name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="cr-phone"
          label="Phone or WhatsApp number"
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <TextField
          id="cr-email"
          label="Email (optional)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <SelectField
        id="cr-item-type"
        label="Item type"
        options={ITEM_OPTIONS}
        value={itemType}
        onChange={(e) => setItemType(e.target.value)}
      />

      <TextArea
        id="cr-description"
        label="Describe what you would like made"
        required
        rows={5}
        placeholder="Preferred colours, approximate size, bouquet flower count, gift message, or occasion."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="cr-budget"
          label="Approximate budget (optional)"
          placeholder="For example: under INR 1500"
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
        />
        <TextField
          id="cr-needed-by"
          label="Needed-by date (optional)"
          type="date"
          value={neededBy}
          onChange={(e) => setNeededBy(e.target.value)}
        />
      </div>

      <Button type="submit" variant="primary" isLoading={loading}>
        Submit custom request
      </Button>
    </form>
  );
}
