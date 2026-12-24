import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { getCartCount } from "@/modules/cart/server";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, cartCount] = await Promise.all([
    getPublicSiteSettings(),
    getCartCount(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        cartCount={cartCount}
        brandName={settings.storeName}
        announcement={settings.announcement}
        whatsappNumber={settings.whatsappNumber}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter
        brandName={settings.storeName}
        contactEmail={settings.contactEmail}
        contactPhone={settings.contactPhone}
        meeshoShopUrl={settings.meeshoShopUrl}
      />
      <MobileBottomNav />
    </div>
  );
}
