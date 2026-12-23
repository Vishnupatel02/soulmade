"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormFields";
import { submitContactEnquiryAction } from "@/modules/enquiries/server";

export function ContactForm() {
  const [customerName, setCustomerName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await submitContactEnquiryAction({
      customerName,
      contactPhone,
      contactEmail,
      message,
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
      <div className="space-y-2 border border-pistachio/40 bg-cotton-100 p-6">
        <p className="font-bold text-pistachio">Message received</p>
        <p className="text-ink">
          Reference <strong className="tabular-nums">{reference}</strong>. The
          seller will follow up using your contact details.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-cotton-200 bg-cotton-100 p-6"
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
        <label htmlFor="ct-website">Website</label>
        <input
          id="ct-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      <TextField
        id="ct-name"
        label="Your name"
        required
        value={customerName}
        onChange={(e) => setCustomerName(e.target.value)}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="ct-phone"
          label="Phone or WhatsApp number"
          type="tel"
          required
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
        />
        <TextField
          id="ct-email"
          label="Email (optional)"
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
        />
      </div>
      <TextArea
        id="ct-message"
        label="Message"
        required
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <Button type="submit" variant="primary" isLoading={loading}>
        Send message
      </Button>
    </form>
  );
}
