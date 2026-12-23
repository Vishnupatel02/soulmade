import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy policy"
      summary="Only the personal details required to fulfil orders, answer enquiries, and provide order tracking are collected. Payment card details are never stored on this site."
      pendingNote="Pending owner input: seller contact email for privacy and data-deletion requests, and retention period confirmation before launch."
    />
  );
}
