"use client";

import React, { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS, PROFILE_DATA } from "@/features/portfolio/data/portfolio";
import { FrameStyle } from "@/shared/components/FrameStyle";
import type { HeroFrameStyle, HeroShadowStyle } from "@/shared/lib/hero-media";
import { handleTabListKeyDown } from "@/shared/lib/keyboard-nav";
import type { SectionId } from "@/features/portfolio/types/portfolio";

interface NavbarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  brandName?: string;
  brandSubtitle?: string;
  avatarUrl?: string | null;
  avatarFrameStyle?: HeroFrameStyle;
  avatarShadowStyle?: HeroShadowStyle;
  avatarShadowColor?: string;
}

export function Navbar({
  activeSection,
  onSelectSection,
  brandName = PROFILE_DATA.brandName,
  brandSubtitle = PROFILE_DATA.brandSubtitle,
  avatarUrl,
  avatarFrameStyle = "circle",
  avatarShadowStyle = "soft",
  avatarShadowColor = "#4F46E5",
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const handleSelect = (id: SectionId) => {
    onSelectSection(id);
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-slate-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-5 sm:px-8 lg:px-12">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <FrameStyle
            shape={avatarFrameStyle}
            shadow={avatarShadowStyle}
            shadowColor={avatarShadowColor}
            className="h-10 w-10 shrink-0"
          >
            {avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarUrl}
                alt={brandName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="h-full w-full bg-[#09122C]" />
            )}
          </FrameStyle>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-[16px] font-semibold tracking-tight text-[#0F172A]">
              {brandName}
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase">
              {brandSubtitle}
            </span>
          </span>
        </button>

        {/* Desktop Center Pill Navbar */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center rounded-full border border-slate-200/90 bg-white px-2.5 py-1.5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
        >
          <ul
            data-tablist-container
            data-nav-bar="main"
            className="flex items-center gap-1 lg:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              const activeGradient =
                item.id === "home"
                  ? "bg-gradient-to-r from-[#4338CA] to-[#4F46E5]"
                  : "bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9]";

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    data-tab-id={item.id}
                    onClick={() => handleSelect(item.id)}
                    onKeyDown={(e) =>
                      handleTabListKeyDown(
                        e,
                        NAV_ITEMS.map((n) => n.id),
                        item.id,
                        handleSelect
                      )
                    }
                    aria-current={isActive ? "page" : undefined}
                    className={`rounded-full px-4 lg:px-5 py-2 text-[14px] font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isActive
                        ? `${activeGradient} text-white shadow-sm`
                        : "text-slate-700 hover:text-indigo-600 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right spacer on desktop to keep pill visually balanced */}
        <div className="hidden lg:block w-[140px]" aria-hidden="true" />

        {/* Mobile Menu Button */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-primary-navigation"
          className="md:hidden inline-flex items-center justify-center rounded-full border border-slate-200 p-2.5 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      <nav
        id="mobile-primary-navigation"
        aria-label="Mobile Navigation"
        hidden={!mobileOpen}
        className="md:hidden border-t border-slate-100 bg-white px-4 pb-4 pt-2 shadow-md"
      >
          <ul className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full rounded-full px-4 py-2.5 text-sm font-semibold text-center transition ${
                      isActive
                        ? "bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white"
                        : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                    } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
      </nav>
    </header>
  );
}
