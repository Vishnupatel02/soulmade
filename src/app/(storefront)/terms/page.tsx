import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "Terms governing browsing, orders, manual UPI verification, Cash on Delivery, custom requests, and use of the SOULMADE storefront.",
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms of service"
      summary="These terms govern your use of the SOULMADE website and any orders or custom gift requests placed through it."
      lastUpdated="24 December 2026"
      sections={[
        {
          heading: "Using this website",
          paragraphs: [
            "By accessing or ordering from SOULMADE, you agree to provide accurate contact and delivery information and to use this website only for lawful, personal purchasing and enquiry purposes. You agree not to interfere with website security, attempt unauthorised access to administrative areas, or submit spam or harmful files.",
          ],
        },
        {
          heading: "Product descriptions and handmade variations",
          paragraphs: [
            "We aim to represent every product honestly with accurate descriptions, prices, and photographs. Because SOULMADE items are handmade, slight variations in shape, size, colour shading, resin texture, or flower arrangement may occur between individual pieces and photographs.",
            "Colours may also appear slightly different across phone and computer screens due to display settings and lighting.",
          ],
        },
        {
          heading: "Pricing and availability",
          paragraphs: [
            "All prices are listed in Indian Rupees (INR) and verified on our server during checkout. Shipping charges, if applicable, are shown clearly before you confirm your order. We reserve the right to update prices, availability, or product listings before an order is confirmed.",
          ],
        },
        {
          heading: "Orders and order confirmation",
          paragraphs: [
            "Submitting checkout creates a purchase request subject to availability verification and payment rules below. We reserve the right to decline or cancel an order if an item becomes unavailable, a pricing error occurs, or delivery information cannot be verified, with any verified payment refunded in full.",
          ],
        },
        {
          heading: "UPI manual payment verification",
          paragraphs: [
            "When you select UPI at checkout, a temporary payment attempt is created with the exact server-calculated order total. Opening a UPI app, scanning the QR code, or returning to our website does not automatically confirm payment or mark an order as paid.",
            "Every UPI order remains pending until SOULMADE manually verifies the received transaction. Inventory is committed and the final confirmed order is created only after verification.",
          ],
        },
        {
          heading: "Cash on Delivery (COD)",
          paragraphs: [
            "Where COD is enabled at checkout, your order is recorded as placed with payment status unpaid until collected upon delivery. Please ensure someone is available at the delivery address with the exact payable amount when the courier arrives.",
          ],
        },
        {
          heading: "Cancellations, shipping, returns, and refunds",
          paragraphs: [
            "Order preparation estimates, delivery timelines, cancellations, returns, and refunds are governed by our Shipping and Delivery policy (/shipping) and Returns and Refunds policy (/returns). Please review both pages before placing an order.",
          ],
        },
        {
          heading: "Custom orders and reference photographs",
          paragraphs: [
            "When submitting a custom order request, you may upload reference photographs to help explain your idea. By uploading an image, you confirm that you have permission to share it for the purpose of creating your gift request. Reference images are kept private for review by SOULMADE and are not published publicly.",
            "Final custom designs, yarn/material availability, pricing, and completion timelines are confirmed directly with you before crafting starts.",
          ],
        },
        {
          heading: "Intellectual property",
          paragraphs: [
            "The SOULMADE name, logo, original product photographs, written descriptions, and website design belong to SOULMADE and may not be copied, redistributed, or used for commercial purposes without permission.",
          ],
        },
        {
          heading: "Customer responsibilities",
          bullets: [
            "Provide an accurate full name, valid email address, reachable phone/WhatsApp number, and complete delivery address.",
            "Review selected product varieties, colours, quantities, and totals carefully before submitting checkout.",
            "Inspect deliveries promptly and report any genuine transit damage, defect, or missing item within 48 hours of delivery.",
          ],
        },
        {
          heading: "Disputes and applicable Indian law",
          paragraphs: [
            "These terms are governed by the applicable laws of India, including relevant consumer protection principles under the Consumer Protection Act, 2019. If any issue arises with an order, please contact us first by email or WhatsApp so we can resolve it promptly and in good faith.",
          ],
        },
      ]}
    />
  );
}
