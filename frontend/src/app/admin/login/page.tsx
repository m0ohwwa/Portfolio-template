import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/features/admin/components/AdminLoginForm";
import { getAuthorizedAdmin } from "@backend/admin/auth";

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string; redirectTo?: string }>;
}

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "Your account is not authorized for administrator access.",
  session_required: "Please sign in with an administrator account to continue.",
  unconfigured:
    "Supabase Auth is not configured yet. Please set NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
};

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const authResult = await getAuthorizedAdmin();
  if (authResult.authorized) {
    redirect("/admin");
  }

  const params = await searchParams;
  const initialError = params.error ? ERROR_MESSAGES[params.error] : undefined;

  return (
    <div className="admin-theme flex min-h-screen flex-col items-center justify-center bg-transparent px-4 py-12">
      <AdminLoginForm
        redirectTo={params.redirectTo}
        initialError={initialError}
      />
      <Link
        href="/"
        className="mt-6 text-[13px] font-medium text-slate-500 hover:text-indigo-600"
      >
        Back
      </Link>
    </div>
  );
}
