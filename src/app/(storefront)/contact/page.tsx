import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { buildWhatsAppUrl } from "@/lib/validation";
import { ContactForm } from "@/components/storefront/ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Hello, I have a question about your handmade crochet products."
  );

  const hasContactDetails = Boolean(
    settings.contactPhone || settings.contactEmail || settings.businessAddress || whatsappUrl
  );

  return (
    <div className="site-container py-14 md:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <h1 className="type-h1 text-ink">Contact</h1>
          <p className="text-ink-soft">
            Reach out with questions about an order, delivery timing, colours,
            or a custom piece.
          </p>

          {hasContactDetails ? (
            <div className="space-y-3 border border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem]">
              {settings.contactPhone && (
                <p>
                  Phone: <strong className="text-ink">{settings.contactPhone}</strong>
                </p>
              )}
              {settings.contactEmail && (
                <p>
                  Email: <strong className="text-ink">{settings.contactEmail}</strong>
                </p>
              )}
              {settings.businessAddress && (
                <p className="whitespace-pre-line text-ink-soft">
                  {settings.businessAddress}
                </p>
              )}
              {whatsappUrl && (
                <div className="pt-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-[4px] border border-pistachio/50 bg-cotton-50 px-4 text-[0.875rem] font-bold text-pistachio hover:bg-cotton-200/30"
                  >
                    Message on WhatsApp
                  </a>
                </div>
              )}
            </div>
          ) : (
            <p className="border border-dashed border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem] text-ink-soft">
              Real phone, WhatsApp, email, and shipping origin city can be added
              in admin settings. No contact details are invented here.
            </p>
          )}
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
