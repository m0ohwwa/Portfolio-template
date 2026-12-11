import React from "react";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { requireAuthorizedAdmin } from "@backend/admin/auth";
import { createClient } from "@backend/supabase/server";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminUser = await requireAuthorizedAdmin();
  const supabase = await createClient();
  const { data: profile } = supabase
    ? await supabase
        .from("profiles")
        .select("brand_name, avatar_url")
        .limit(1)
        .maybeSingle()
    : { data: null };

  const displayName = profile?.brand_name || "Portfolio Admin CMS";
  const avatarUrl = profile?.avatar_url;

  return (
    <div className="admin-theme min-h-screen text-[var(--admin-text)]">
      <header className="border-b border-[var(--admin-border)] bg-[var(--admin-card)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <Link href="/admin/profile" className="flex items-center gap-3">
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-10 w-10 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4338CA] text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
            )}
            <div>
              <p className="text-[15px] font-semibold text-slate-900">
                {displayName}
              </p>
              <p className="text-[12px] text-slate-500">
                Admin • {adminUser.email}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/messages"
              aria-label="Messages"
              title="Messages"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-8 lg:flex-row">
        <AdminSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
