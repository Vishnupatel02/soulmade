import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <PolicyPage
      title="Contact"
      summary="Questions about an existing order, delivery timelines, or a custom crochet piece."
      pendingNote="Pending owner input: real phone or WhatsApp number, email address, Instagram link, and shipping origin city (PROJECT_REQUIREMENTS.md question 2). No contact details are invented."
    />
  );
}
