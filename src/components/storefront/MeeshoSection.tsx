export function MeeshoSection({
  meeshoShopUrl,
  enabled,
}: {
  meeshoShopUrl: string | null;
  enabled: boolean;
}) {
  if (!enabled && !meeshoShopUrl) return null;

  return (
    <section className="site-container py-14 md:py-20">
      <div className="border border-cotton-200 bg-cotton-100 p-6 md:p-8">
        <div className="max-w-[60ch] space-y-3">
          <h2 className="type-h2 text-ink">Also available on Meesho</h2>
          {meeshoShopUrl ? (
            <>
              <p className="text-ink-soft">
                Selected handmade pieces can also be ordered through our Meesho
                shop. Availability and pricing are managed separately from this
                website.
              </p>
              <div className="pt-2">
                <a
                  href={meeshoShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-[4px] border border-indigo-vat bg-cotton-50 px-5 text-[0.875rem] font-bold text-indigo-vat hover:bg-cotton-200/40"
                >
                  Visit our Meesho shop
                </a>
              </div>
            </>
          ) : (
            <p className="text-ink-soft">
              Our Meesho marketplace link will be published here once the owner
              adds the verified shop URL in admin settings.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
