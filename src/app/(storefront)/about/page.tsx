import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = {
  title: "About the craft",
  description:
    "The story behind SOULMADE handmade crochet bouquets, bags, mould art, resin art, photo frames, keychains, and customised gifts.",
};

export default function AboutPage() {
  return (
    <PolicyPage
      title="About the craft"
      summary="SOULMADE creates thoughtful handmade gifts in small batches, shaped with patience, care, and personal detail."
      showBrandQuote
      cta={{ href: "/custom-order", label: "Request a custom gift" }}
      sections={[
        {
          heading: "Made slowly, by hand",
          paragraphs: [
            "Every piece at SOULMADE begins with an idea and takes shape through patience, creativity, and the warmth of handmade craftsmanship. Rather than mass-producing identical items, each creation is assembled, finished, and checked by hand before it leaves for its new home.",
            "Because real hands craft every stitch, pour, and frame, subtle variations in texture, petal placement, or finish are a natural part of what makes each gift genuinely one of a kind.",
          ],
        },
        {
          heading: "What we make",
          paragraphs: [
            "Our catalogue brings together everyday keepsakes and occasion gifts across multiple handmade disciplines:",
          ],
          bullets: [
            "Crochet flower bouquets designed to last long after fresh stems fade.",
            "Crochet bags crafted for practical everyday use and gifting.",
            "Mould art pieces cast and finished for home decor and thoughtful presents.",
            "Resin art keepsakes and decorative pieces with careful detailing.",
            "Photo frames personalised to hold meaningful memories.",
            "Keychains made as small, joyful gifts for bags, keys, and favours.",
            "Decorative single flowers and floral accents for desks and shelves.",
            "Customised gifts tailored to your preferred colours, themes, and occasions.",
          ],
        },
        {
          heading: "Why handmade matters",
          paragraphs: [
            "We believe handmade gifts are more than just objects. They carry memories, emotions, and stories worth keeping. Whether you are celebrating a birthday, anniversary, festival, graduation, or sending a quiet thank-you, a gift made with care feels personal in a way off-the-shelf items rarely do.",
          ],
        },
        {
          heading: "Custom orders and personal touch",
          paragraphs: [
            "Looking for a specific flower colour, keepsake frame style, or personalised gift idea? Through our Custom Order page, you can describe what you have in mind, share reference photographs privately, and let us know when you need it. Every request is reviewed personally before confirming design details, timeline, and price.",
          ],
        },
      ]}
    />
  );
}
