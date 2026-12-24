import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How SOULMADE collects, uses, stores, protects, and lets you manage your personal information and custom reference photos.",
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy policy"
      summary="SOULMADE collects only the personal information needed to process orders, respond to enquiries, fulfil custom requests, and help you track your gifts."
      lastUpdated="24 December 2026"
      sections={[
        {
          heading: "Information we collect",
          paragraphs: [
            "Depending on how you use our website, we may collect:",
          ],
          bullets: [
            "Contact details: full name, email address, and phone or WhatsApp number.",
            "Delivery details: street address, landmark, city, state, 6-digit pincode, and optional order notes.",
            "Order and payment-related details: order number, items, selected varieties, quantities, order total, payment method (UPI or COD), payment status, selected UPI app, and any payment reference you provide.",
            "Enquiries and custom orders: questions sent via Ask the Seller or Contact, custom gift descriptions, budgets, dates, and optional uploaded reference photographs.",
          ],
        },
        {
          heading: "Payment card details",
          paragraphs: [
            "SOULMADE does not collect, process, or store credit card numbers, debit card numbers, CVV codes, UPI PINs, or net-banking passwords on this website. UPI payments take place directly inside your own UPI application.",
          ],
        },
        {
          heading: "Custom order reference photographs",
          paragraphs: [
            "Reference photographs uploaded with a custom order request are stored privately outside the public storefront and are never displayed publicly to other customers. Only authorised SOULMADE administration can view those images to review and prepare your custom gift request.",
          ],
        },
        {
          heading: "How we use your information",
          bullets: [
            "To validate, process, pack, ship, and deliver your orders.",
            "To manually verify UPI payments and keep accurate order records.",
            "To provide order tracking through your order number and contact verification.",
            "To send transactional order notifications and status updates by email (when email delivery is enabled) and respond to enquiries or custom requests.",
            "To protect the website against spam, abuse, and unauthorised access.",
          ],
        },
        {
          heading: "Cookies and essential website functionality",
          paragraphs: [
            "We use essential, strictly necessary cookies to keep your shopping cart working across pages and to maintain secure administrator sign-in sessions. We do not use advertising trackers or sell your personal browsing data to third parties.",
          ],
        },
        {
          heading: "Service providers and data sharing",
          paragraphs: [
            "We never sell your personal information. We share only the minimum data necessary with trusted infrastructure and delivery partners required to run the store:",
          ],
          bullets: [
            "Website hosting and edge delivery (Vercel) to serve the storefront securely over HTTPS.",
            "Database and file storage (Supabase) to store orders, catalogue records, and uploaded images.",
            "Email delivery (Resend, when enabled) to send transactional order and status notifications.",
            "Third-party courier partners (name, phone, and delivery address only) to deliver your parcel.",
            "External links such as WhatsApp, Instagram, or Meesho are governed by those platforms' own privacy policies once you open them.",
          ],
        },
        {
          heading: "Security and restricted access",
          paragraphs: [
            "We take reasonable technical and organisational measures to protect customer information, including HTTPS encryption, server-side input validation, rate limiting, salted password hashing and session protection for administration, and restricted access to private custom-order uploads. No online system can guarantee absolute security, so please contact us promptly if you suspect any misuse of your order details.",
          ],
        },
        {
          heading: "Data retention",
          paragraphs: [
            "We retain order and enquiry records for as long as reasonably needed to fulfil orders, provide support, handle returns or disputes, and comply with applicable Indian accounting or legal requirements. Shopping cart cookies expire automatically after 30 days.",
          ],
        },
        {
          heading: "Your privacy rights and deletion requests",
          paragraphs: [
            "In line with applicable Indian data-protection principles, including the Digital Personal Data Protection Act, 2023, you may contact us to request access to, correction of, or deletion of your personal information (subject to records we must retain for pending orders, dispute resolution, or legal obligations). To make a privacy or deletion request, email soulmadehandcrafts@gmail.com or message us on WhatsApp at +91 90529 11475.",
          ],
        },
        {
          heading: "Updates to this policy",
          paragraphs: [
            "We may update this Privacy Policy occasionally to reflect changes in our store practices or applicable law. The latest update date is shown at the top of this page.",
          ],
        },
      ]}
    />
  );
}
