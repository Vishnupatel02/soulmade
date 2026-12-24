import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "Shipping and delivery",
  description:
    "Processing times, preparation estimates, shipping charges, tracking, and delivery support for SOULMADE handmade gifts across India.",
};

export default function ShippingPage() {
  return (
    <PolicyPage
      title="Shipping and delivery"
      summary="Every SOULMADE order is carefully packed by hand so your handmade gifts arrive safely."
      lastUpdated="24 December 2026"
      cta={{ href: "/track", label: "Track an order" }}
      sections={[
        {
          heading: "Order confirmation and processing",
          paragraphs: [
            "For Cash on Delivery (COD) orders, processing begins once your order is confirmed on our website and validated by our team.",
            "For UPI orders, payment is verified manually against the transaction received by SOULMADE. Processing begins only after your payment has been verified and confirmed.",
          ],
        },
        {
          heading: "Preparation times (estimates, not guarantees)",
          paragraphs: [
            "Because handmade items require careful crafting and protective packing, please allow the following estimated preparation times before dispatch:",
          ],
          bullets: [
            "Ready-to-ship / in-stock pieces: typically 1 to 3 working days to pack and dispatch.",
            "Made-to-order pieces: typically 4 to 10 working days depending on design complexity and order queue.",
            "Customised gifts: timelines are discussed and agreed upon personally before you confirm your order.",
          ],
        },
        {
          heading: "Dispatch and delivery",
          paragraphs: [
            "Orders are shipped within India through available third-party courier services based on your delivery pincode. Once dispatched, standard delivery typically takes an estimated 3 to 7 working days depending on distance and courier connectivity.",
            "All preparation and transit timeframes are good-faith estimates rather than guaranteed delivery dates. During festivals, peak gifting seasons, or severe weather, please place your order earlier than usual.",
          ],
        },
        {
          heading: "Shipping charges",
          paragraphs: [
            "Applicable shipping charges (if any) are calculated automatically at checkout based on current store settings and displayed clearly before you place your order. Free shipping thresholds, when active, are applied automatically at checkout.",
          ],
        },
        {
          heading: "Delivery delays",
          paragraphs: [
            "Once a parcel is handed over to the courier, transit times are outside our direct control. Delays caused by courier operations, regional holidays, weather disruptions, or remote pincode routing may occasionally occur. If your order appears unusually delayed, contact us on WhatsApp or email and we will help follow up.",
          ],
        },
        {
          heading: "Incorrect or incomplete addresses",
          paragraphs: [
            "Please double-check your full delivery address, landmark, city, state, 6-digit pincode, phone number, and email before completing checkout. If you notice a mistake, message us immediately on WhatsApp before the parcel is dispatched.",
            "SOULMADE cannot be held responsible for delays, failed delivery attempts, or returned parcels caused by incorrect or incomplete address details provided at checkout. Re-shipping returned parcels may attract additional courier charges.",
          ],
        },
        {
          heading: "Damaged packages in transit",
          paragraphs: [
            "We pack bouquets, resin art, mould art, and photo frames carefully to reduce transit risk. If your package arrives visibly damaged, please take clear photographs of the outer packaging and the item (an unboxing video is helpful where possible) and contact us within 48 hours of delivery so we can assist promptly.",
          ],
        },
        {
          heading: "Tracking your order",
          paragraphs: [
            "You can check your order status anytime on our Track Order page using your order number together with the phone number or email address used at checkout. Where a courier tracking number is issued, it will be displayed in your order status updates.",
          ],
        },
      ]}
    />
  );
}
