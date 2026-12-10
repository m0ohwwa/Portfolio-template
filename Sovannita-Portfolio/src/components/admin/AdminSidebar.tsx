"use client";

import React, { useEffect, useRef, useState } from "react";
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
  GripVertical,
  MapPin,
  Menu,
  Paintbrush,
  RotateCcw,
  Settings2,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { LogoutButton } from "@/components/admin/LogoutButton";

const DEFAULT_ADMIN_LINKS = [
  { href: "/admin/profile", label: "Profile", icon: User },
  { href: "/admin/about-me", label: "About Me", icon: BookOpen },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/experiences", label: "Experiences", icon: Briefcase },
  { href: "/admin/skills", label: "Skills", icon: Code2 },
  { href: "/admin/contact", label: "Contact", icon: MapPin },
  { href: "/admin/appearance", label: "Appearance", icon: Paintbrush },
  { href: "/admin/welcome", label: "Welcome Page", icon: Sparkles },
];

type AdminLinkItem = (typeof DEFAULT_ADMIN_LINKS)[number];

function applyOrder(savedHrefs: string[]): AdminLinkItem[] {
  const byHref = new Map(DEFAULT_ADMIN_LINKS.map((item) => [item.href, item]));
  const ordered: AdminLinkItem[] = [];
  for (const href of savedHrefs) {
    const found = byHref.get(href);
    if (found) {
      ordered.push(found);
      byHref.delete(href);
    }
  }
  for (const remaining of byHref.values()) {
    ordered.push(remaining);
  }
  return ordered;
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [links, setLinks] = useState<AdminLinkItem[]>(DEFAULT_ADMIN_LINKS);
  const [draggingHref, setDraggingHref] = useState<string | null>(null);
  const draggingHrefRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadOrder() {
      try {
        const res = await fetch("/api/admin/sidebar-order", {
          cache: "no-store",
        });
        const json = (await res.json()) as { data?: string[] | null };
        if (active && res.ok && Array.isArray(json.data) && json.data.length > 0) {
          setLinks(applyOrder(json.data));
        }
      } catch {
        // Keep default order on network error
      }
    }
    loadOrder();
    return () => {
      active = false;
    };
  }, []);

  const persistOrder = async (nextLinks: AdminLinkItem[]) => {
    try {
      await fetch("/api/admin/sidebar-order", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: nextLinks.map((l) => l.href) }),
      });
    } catch {
      // Ignore transient network errors
    }
  };

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (
      fromIdx === toIdx ||
      fromIdx < 0 ||
      toIdx < 0 ||
      fromIdx >= links.length ||
      toIdx >= links.length
    ) {
      return;
    }
    const next = [...links];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setLinks(next);
    return next;
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    href: string,
  ) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingHrefRef.current = href;
    setDraggingHref(href);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const activeHref = draggingHrefRef.current;
    if (!activeHref) return;

    const el = document.elementFromPoint(e.clientX, e.clientY);
    const targetRow = el?.closest<HTMLElement>("[data-sidebar-href]");
    const targetHref = targetRow?.dataset.sidebarHref;
    if (!targetHref || targetHref === activeHref) return;

    setLinks((prev) => {
      const fromIdx = prev.findIndex((i) => i.href === activeHref);
      const toIdx = prev.findIndex((i) => i.href === targetHref);
      if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handlePointerUp = () => {
    if (!draggingHrefRef.current) return;
    draggingHrefRef.current = null;
    setDraggingHref(null);
    void persistOrder(links);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const targetIdx = e.key === "ArrowUp" ? index - 1 : index + 1;
    const next = moveItem(index, targetIdx);
    if (next) void persistOrder(next);
  };

  const isCustomOrder = links.some(
    (item, idx) => item.href !== DEFAULT_ADMIN_LINKS[idx]?.href,
  );

  const handleResetOrder = () => {
    setLinks(DEFAULT_ADMIN_LINKS);
    void persistOrder(DEFAULT_ADMIN_LINKS);
  };

  const navContent = (settingsMenuId: string) => (
    <nav aria-label="Admin Sidebar" className="space-y-1">
      {links.map((item, index) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        const isDragging = draggingHref === item.href;

        return (
          <div
            key={item.href}
            data-sidebar-href={item.href}
            className={`group flex items-center gap-1 rounded-xl transition ${
              isDragging ? "bg-indigo-50 ring-2 ring-indigo-300" : ""
            }`}
          >
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex flex-1 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition ${
                isActive
                  ? "bg-[#4338CA] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>

            <button
              type="button"
              aria-label={`Reorder ${item.label}. Use Up or Down arrow keys, or drag.`}
              onPointerDown={(e) => handlePointerDown(e, item.href)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`touch-none rounded-lg p-1.5 text-slate-400 transition hover:text-slate-700 focus:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-grab active:cursor-grabbing ${
                isDragging ? "opacity-100 text-indigo-600" : "opacity-0 group-hover:opacity-100"
              }`}
            >
              <GripVertical className="h-4 w-4" />
            </button>
          </div>
        );
      })}

      {isCustomOrder && (
        <button
          type="button"
          onClick={handleResetOrder}
          className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset order</span>
        </button>
      )}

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
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Menu</span>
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
