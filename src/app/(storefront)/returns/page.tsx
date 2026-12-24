import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Returns and refunds",
  description:
    "Fair return, replacement, cancellation, and refund policies for SOULMADE handmade and customised products.",
};

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns and refunds"
      summary="We want every SOULMADE gift to reach you in wonderful condition. This policy explains how we handle damaged items, errors, cancellations, and refunds."
      lastUpdated="24 December 2026"
      cta={{ href: "/contact", label: "Contact support" }}
      sections={[
        {
          heading: "Damaged, defective, or incorrect products",
          paragraphs: [
            "If you receive a product that is damaged in transit, has a genuine manufacturing defect, or differs materially from the item or variety you ordered (for example, wrong colour or wrong product), we will make it right through a repair, replacement, or refund as appropriate.",
          ],
        },
        {
          heading: "Missing items",
          paragraphs: [
            "If an item or accessory is missing from your delivered order, please notify us within 48 hours of delivery with your order number and photos of what arrived inside the parcel. After verification, we will arrange to send the missing item or issue a proportional refund.",
          ],
        },
        {
          heading: "How to report an issue",
          paragraphs: [
            "To help us resolve issues quickly and fairly, please contact us on WhatsApp (+91 90529 11475) or email (soulmadehandcrafts@gmail.com) within 48 hours of receiving your parcel with:",
          ],
          bullets: [
            "Your order number.",
            "A brief description of the issue.",
            "Clear photographs showing the outer box/packaging and the product issue.",
            "An unboxing video, if available, which helps verify transit damage faster.",
          ],
        },
        {
          heading: "Return eligibility and conditions",
          paragraphs: [
            "For eligible returns of standard, non-customised items approved by our team:",
          ],
          bullets: [
            "Items must be unused, in their original condition, and packed securely with all included accessories or wrapping.",
            "Subtle handmade variations (such as minor differences in stitch tension, petal angle, resin swirl patterns, or screen-to-real-life colour tone) are natural characteristics of handcrafted work and are not treated as defects.",
            "Please do not ship a parcel back without contacting us first for return confirmation and instructions.",
          ],
        },
        {
          heading: "Customised and personalised products",
          paragraphs: [
            "Customised, made-to-order, and personalised items (including custom bouquets, bespoke colours, personalised photo frames, or custom resin pieces) are crafted specifically for you. For this reason, they cannot ordinarily be returned or cancelled solely due to a change of mind once crafting has begun.",
            "However, this never excludes genuine defects or seller errors. If a customised product arrives damaged in transit, defective, or clearly incorrect compared with what was agreed, we will gladly review and resolve it with a replacement, remake, or appropriate refund.",
          ],
        },
        {
          heading: "Order cancellations",
          bullets: [
            "Standard orders may be requested for cancellation before dispatch by contacting us on WhatsApp or email with your order number.",
            "Once a parcel has been dispatched, it can no longer be cancelled in transit.",
            "Customised or made-to-order items can be cancelled only before crafting begins. Once materials are prepared or work has started, cancellation may not be possible.",
          ],
        },
        {
          heading: "Refund approval and processing",
          paragraphs: [
            "Once a return or issue claim is reviewed and approved, we will notify you by email or WhatsApp. Refunds are typically initiated within 5 to 7 working days after approval (or after the returned item is received and inspected, where a return is required).",
          ],
        },
        {
          heading: "Refunds for UPI and Cash on Delivery (COD) orders",
          bullets: [
            "UPI orders: Approved refunds are sent back to the original UPI ID or bank details shared by you and confirmed with our team.",
            "COD orders: Since payment was collected on delivery, approved refunds are processed via UPI or bank transfer to details you provide after approval.",
            "Note that cancelling or deleting a local order record does not automatically reverse a bank or UPI payment; all real refunds are processed explicitly and confirmed with you.",
          ],
        },
      ]}
    />
  );
}
