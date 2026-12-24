import Link from "next/link";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { SITE_CONFIG } from "@/lib/site";

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export function PolicyPage({
  title,
  summary,
  lastUpdated,
  sections,
  showBrandQuote = false,
  showContactBlock = true,
  cta,
}: {
  title: string;
  summary: string;
  lastUpdated?: string;
  sections: PolicySection[];
  showBrandQuote?: boolean;
  showContactBlock?: boolean;
  cta?: { href: string; label: string };
}) {
  return (
    <article className="site-container py-14 md:py-24">
      <div className="mx-auto max-w-[70ch] space-y-8">
        <header className="space-y-4">
          <p className="font-brand text-[1rem] font-medium tracking-[0.06em] text-ink-soft">
            {SITE_CONFIG.fullBrandTitle}
          </p>
          <h1 className="type-h1 text-ink">{title}</h1>
          <p className="text-[1.125rem] leading-[1.7] text-ink-soft">{summary}</p>
          {lastUpdated && (
            <p className="text-[0.8125rem] text-ink-soft">
              Last updated: {lastUpdated}
            </p>
          )}
        </header>

        {showBrandQuote && (
          <blockquote className="border-l-2 border-indigo-vat bg-cotton-100 px-6 py-5 font-display text-[1.25rem] italic leading-relaxed text-ink">
            &ldquo;Every Creation Tells a Story, Every Gift Holds a Heart.&rdquo;
          </blockquote>
        )}

        <StitchDivider />

        <div className="space-y-9">
          {sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="type-h2 text-ink">{section.heading}</h2>
              {section.paragraphs?.map((p, idx) => (
                <p
                  key={idx}
                  className="text-[1rem] leading-[1.75] text-ink-soft"
                >
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="list-disc space-y-2 pl-5 text-[1rem] leading-[1.7] text-ink-soft">
                  {section.bullets.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {showContactBlock && (
          <>
            <StitchDivider />
            <section className="space-y-3 border border-cotton-200 bg-cotton-100 p-6">
              <h2 className="type-h3 text-ink">Contact SOULMADE</h2>
              <p className="text-[0.9375rem] leading-relaxed text-ink-soft">
                For questions about orders, shipping, returns, privacy, or
                custom gifts, reach out directly:
              </p>
              <ul className="space-y-2 text-[0.9375rem] text-ink">
                <li>
                  <strong>Email:</strong>{" "}
                  <a
                    href="mailto:soulmadehandcrafts@gmail.com"
                    className="font-bold text-indigo-vat underline underline-offset-4"
                  >
                    soulmadehandcrafts@gmail.com
                  </a>
                </li>
                <li>
                  <strong>WhatsApp:</strong>{" "}
                  <a
                    href={SITE_CONFIG.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-indigo-vat underline underline-offset-4"
                  >
                    +91 90529 11475
                  </a>
                </li>
                <li>
                  <strong>Instagram:</strong>{" "}
                  <a
                    href={SITE_CONFIG.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-indigo-vat underline underline-offset-4"
                  >
                    @soul.made69
                  </a>
                </li>
              </ul>
              {cta && (
                <div className="pt-2">
                  <Link
                    href={cta.href}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-indigo-vat px-5 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
                  >
                    {cta.label}
                  </Link>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </article>
  );
}
