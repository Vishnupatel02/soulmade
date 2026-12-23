import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/modules/auth/session";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = { title: "Admin login" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-cotton-50 px-5 py-12">
      <div className="w-full max-w-[420px] space-y-6 border border-cotton-200 bg-cotton-100 p-8">
        <div>
          <h1 className="type-h2 text-ink">Shop admin sign in</h1>
          <p className="mt-2 text-[0.875rem] text-ink-soft">
            Authorised owner access only. There is no public admin registration.
          </p>
        </div>

        <AdminLoginForm />

        <p className="text-[0.8125rem] text-ink-soft">
          Create the first admin account locally with{" "}
          <code className="bg-cotton-50 px-1 py-0.5 text-ink">
            npx tsx scripts/create-admin.ts
          </code>
          .
        </p>

        <Link
          href="/"
          className="inline-block text-[0.875rem] font-bold text-indigo-vat underline underline-offset-4"
        >
          Return to storefront
        </Link>
      </div>
    </div>
  );
}
