import React from "react";
import Link from "next/link";
import { requireAuthorizedAdmin } from "@backend/admin/auth";
import { createClient } from "@backend/supabase/server";

export const dynamic = "force-dynamic";

async function getCount(table: string, filterCol?: string, filterVal?: unknown) {
  const supabase = await createClient();
  if (!supabase) return 0;
  let query = supabase.from(table).select("id", { count: "exact", head: true });
  if (filterCol && filterVal !== undefined) {
    query = query.eq(filterCol, filterVal);
  }
  const { count } = await query;
  return count ?? 0;
}

export default async function AdminDashboardPage() {
  const adminUser = await requireAuthorizedAdmin();

  const [
    projectsCount,
    skillsCount,
    experiencesCount,
    educationCount,
    certificatesCount,
    languagesCount,
    socialLinksCount,
    unreadMessagesCount,
  ] = await Promise.all([
    getCount("projects"),
    getCount("skills"),
    getCount("experiences"),
    getCount("education"),
    getCount("certificates"),
    getCount("languages"),
    getCount("social_links"),
    getCount("contact_messages", "is_read", false),
  ]);

  const cards = [
    { label: "Projects", count: projectsCount, href: "/admin/projects" },
    { label: "Skills", count: skillsCount, href: "/admin/skills" },
    { label: "Experiences", count: experiencesCount, href: "/admin/experiences" },
    { label: "Education", count: educationCount, href: "/admin/education" },
    { label: "Certificates", count: certificatesCount, href: "/admin/certificates" },
    { label: "Languages", count: languagesCount, href: "/admin/languages" },
    { label: "Social Links", count: socialLinksCount, href: "/admin/social-links" },
    {
      label: "Unread Messages",
      count: unreadMessagesCount,
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-[22px] font-semibold text-slate-900">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-500">
          Signed in as <strong className="text-slate-800">{adminUser.email}</strong>.
          Manage all portfolio sections, drafts, uploads, and contact messages.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300"
          >
            <p className="text-[12.5px] font-medium text-slate-500">
              {card.label}
            </p>
            <p className="mt-2 text-[28px] font-bold text-slate-900">
              {card.count}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
