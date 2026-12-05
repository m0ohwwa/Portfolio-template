"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  ChevronDown,
  Code2,
  Eye,
  FolderKanban,
  GraduationCap,
  Languages,
  LayoutDashboard,
  MapPin,
  Menu,
  Paintbrush,
  Share2,
  Settings2,
  User,
  X,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/contact", label: "Contact", icon: MapPin },
  { href: "/admin/profile", label: "Profile", icon: User },
  { href: "/admin/about-me", label: "About Me", icon: BookOpen },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/experiences", label: "Experiences", icon: Briefcase },
  { href: "/admin/skills", label: "Skills", icon: Code2 },
  { href: "/admin/languages", label: "Languages", icon: Languages },
  { href: "/admin/social-links", label: "Social Links", icon: Share2 },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/admin/appearance"),
  );
  const isAppearanceActive = pathname.startsWith("/admin/appearance");

  const navContent = (settingsMenuId: string) => (
    <nav aria-label="Admin Sidebar" className="space-y-1">
      {ADMIN_LINKS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition ${
              isActive
                ? "bg-[#4338CA] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <div>
        <button
          type="button"
          aria-expanded={settingsOpen}
          aria-controls={settingsMenuId}
          onClick={() => setSettingsOpen((value) => !value)}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <Settings2 className="h-4 w-4 shrink-0" />
          <span className="flex-1 text-left">Settings</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              settingsOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {settingsOpen && (
          <div
            id={settingsMenuId}
            className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3"
          >
            <Link
              href="/admin/appearance"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition ${
                isAppearanceActive
                  ? "bg-[#4338CA] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Paintbrush className="h-4 w-4 shrink-0" />
              <span>Appearance</span>
            </Link>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              aria-label="View page"
              title="View page"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>View page</span>
            </Link>
            <LogoutButton onClick={() => setOpen(false)} />
          </div>
        )}
      </div>
    </nav>
  );

  return (
    <>
      <div className="mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Admin Menu</span>
        </button>
        {open && (
          <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            {navContent("admin-settings-menu-mobile")}
          </div>
        )}
      </div>

      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-3">
          {navContent("admin-settings-menu-desktop")}
        </div>
      </aside>
    </>
  );
}
