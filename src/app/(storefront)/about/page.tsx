import type { Metadata } from "next";
import { PolicyPage } from "@/components/layout/PolicyPage";

export const metadata: Metadata = { title: "About the craft" };

export default function AboutPage() {
  return (
    <PolicyPage
      title="About the craft"
      summary="Every piece in this shop is crocheted by hand in small batches, including flower bouquets, bags, accessories, decorative flowers, home decorations, and custom gifts."
      pendingNote="Pending owner input: the maker story in her own words and real workshop or process photographs."
    />
  );
}
