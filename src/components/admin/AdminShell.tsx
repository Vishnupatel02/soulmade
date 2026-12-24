"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminLogoutAction } from "@/modules/admin/actions";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/custom-requests", label: "Custom requests" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-cotton-50 md:flex-row">
      {/* Sidebar (indigo-vat per DESIGN_SYSTEM.md) */}
      <aside className="bg-indigo-vat text-cotton-50 md:w-60 md:shrink-0">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-6">
          <div>
            <Link href="/admin" prefetch={false} className="font-display text-[1.25rem] font-semibold">
              Shop Admin
            </Link>
            <p className="mt-1 hidden truncate text-[0.8125rem] text-cotton-50/75 md:block">
              {userEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="min-h-[40px] rounded-[4px] border border-cotton-50/30 px-3 text-[0.875rem] font-bold md:hidden"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>

        <nav
          aria-label="Admin navigation"
          className={`${mobileOpen ? "block" : "hidden"} border-t border-cotton-50/15 px-3 py-3 md:block`}
        >
          <ul className="space-y-1">
            {ADMIN_LINKS.map((link) => {
              const active =
                link.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={false}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[40px] items-center rounded-[2px] px-3 text-[0.9375rem] ${
                      active
                        ? "bg-cotton-50 font-bold text-indigo-vat"
                        : "text-cotton-50/90 hover:bg-cotton-50/10"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 space-y-2 border-t border-cotton-50/15 pt-4">
            <Link
              href="/"
              prefetch={false}
              className="flex min-h-[40px] items-center px-3 text-[0.875rem] text-cotton-50/85 hover:underline underline-offset-4"
            >
              View storefront
            </Link>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="flex min-h-[40px] w-full items-center px-3 text-left text-[0.875rem] font-bold text-cotton-50 hover:bg-cotton-50/10"
              >
                Sign out
              </button>
            </form>
          </div>
        </nav>
      </aside>

      {/* Main admin workspace */}
      <main id="main-content" className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">
        {children}
      </main>
    </div>
  );
}
