"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  SelectField,
  TextArea,
  TextField,
} from "@/components/ui/FormFields";
import { submitProductEnquiryAction } from "@/modules/enquiries/server";
import { buildWhatsAppUrl } from "@/lib/validation";

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "price", label: "Price or bulk quote" },
  { value: "availability", label: "Availability / lead time" },
  { value: "colours", label: "Available colours" },
  { value: "customisation", label: "Customisation request" },
  { value: "delivery", label: "Shipping and delivery" },
];

export function AskSellerModal({
  productId,
  productName,
  whatsappNumber,
}: {
  productId: string;
  productName: string;
  whatsappNumber?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [topic, setTopic] = useState("general");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hello, I have a question about "${productName}" (Ref: ${productId}).`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await submitProductEnquiryAction({
      productId,
      productName,
      customerName,
      contactPhone,
      contactEmail,
      topic,
      message,
      website,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setReference(res.reference);
  }

  function handleClose() {
    setOpen(false);
    setError(null);
  }

  return (
    <div className="space-y-3 border-t border-cotton-200 pt-5">
      <p className="text-[0.8125rem] font-bold text-ink-soft">
        Option 3: Ask the seller
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
        >
          Ask the Seller About This Product
        </Button>

        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-pistachio/50 bg-cotton-50 px-4 text-[0.875rem] font-bold text-pistachio hover:bg-cotton-100"
          >
            Message on WhatsApp
          </a>
        )}
      </div>

      {open && (
        <div
          role="region"
          aria-label="Ask the seller enquiry form"
          className="border border-cotton-200 bg-cotton-100 p-5"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-[1.2rem] font-semibold text-ink">
                Ask the seller
              </h3>
              <p className="mt-1 text-[0.875rem] text-ink-soft">
                About: <strong className="text-ink">{productName}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[36px] px-2 text-[0.875rem] font-bold text-ink underline underline-offset-4"
            >
              Close
            </button>
          </div>

          {reference ? (
            <div className="space-y-2 border border-pistachio/40 bg-cotton-50 p-4">
              <p className="font-bold text-pistachio">Enquiry received</p>
              <p className="text-[0.9375rem] text-ink">
                Your enquiry reference is{" "}
                <strong className="tabular-nums">{reference}</strong>. The
                maker will follow up using the contact details you provided.
              </p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setReference(null);
                  setMessage("");
                  setOpen(false);
                }}
              >
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p
                  role="alert"
                  className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
                >
                  {error}
                </p>
              )}

              {/* Hidden honeypot field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input
                  id="enquiry-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <TextField
                id="enquiry-name"
                label="Your name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                  id="enquiry-phone"
                  label="Phone or WhatsApp number"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
                <TextField
                  id="enquiry-email"
                  label="Email (optional)"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>

              <SelectField
                id="enquiry-topic"
                label="What is your question about?"
                options={TOPICS}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />

              <TextArea
                id="enquiry-message"
                label="Your question"
                required
                rows={4}
                placeholder="Ask about price, yarn colours, custom sizes, availability, or delivery timing."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <Button type="submit" variant="primary" isLoading={submitting}>
                Send enquiry
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
