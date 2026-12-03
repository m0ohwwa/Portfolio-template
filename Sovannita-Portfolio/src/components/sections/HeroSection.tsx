import React from "react";
import { ArrowRight, Download, Mail } from "lucide-react";
import { PROFILE_DATA, SOCIAL_LINKS } from "@/data/portfolio";
import type { ProfileData, SectionId, SocialLink } from "@/types/portfolio";
import {
  FacebookBrandIcon,
  GitHubBrandIcon,
  InstagramBrandIcon,
  SpotifyBrandIcon,
} from "@/components/icons/BrandIcons";

interface HeroSectionProps {
  onNavigate: (section: SectionId) => void;
  profile?: ProfileData;
  socialLinks?: SocialLink[];
}

function renderSocialIcon(platform: string) {
  switch (platform) {
    case "github":
      return <GitHubBrandIcon className="h-5 w-5 text-slate-800" />;
    case "spotify":
      return <SpotifyBrandIcon className="h-5 w-5" />;
    case "instagram":
      return <InstagramBrandIcon className="h-5 w-5" />;
    case "facebook":
      return <FacebookBrandIcon className="h-5 w-5" />;
    default:
      return null;
  }
}

export function HeroSection({
  onNavigate,
  profile = PROFILE_DATA,
  socialLinks = SOCIAL_LINKS,
}: HeroSectionProps) {
  const heroSocials = socialLinks.filter(
    (s) => s.placement === "hero" || s.placement === "both"
  );

  return (
    <section
      aria-label="Home"
      className="mx-auto max-w-[1160px] px-4 pt-4 pb-12 sm:px-8 lg:pt-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Avatar Frame + Social Links */}
        <div className="flex flex-col items-center lg:col-span-5">
          <div
            className="w-full max-w-[430px] aspect-square rounded-[28px] p-[3.5px] shadow-[0_10px_30px_rgba(79,70,229,0.08)]"
            style={{
              background:
                "linear-gradient(135deg, #22D3EE 0%, #60A5FA 45%, #A855F7 100%)",
            }}
          >
            <div
              className="flex h-full w-full items-center justify-center overflow-hidden rounded-[24.5px]"
              style={{
                background:
                  "linear-gradient(180deg, #4BA3E3 0%, #83BDE7 55%, #C1DDF1 100%)",
              }}
              aria-label="Profile portrait"
            >
              {profile.avatarUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.avatarUrl}
                  alt={profile.brandName}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>

          {/* 4 Social Links Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            {heroSocials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-medium text-slate-600 transition hover:text-slate-900"
              >
                {renderSocialIcon(social.platform)}
                <span>{social.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Right Column: Headline, Availability, Bio, CTA Buttons */}
        <div className="flex flex-col items-start lg:col-span-7 lg:pl-4">
          <h1 className="font-serif text-[44px] font-bold leading-[1.06] tracking-tight text-[#0F172A] sm:text-[56px] lg:text-[64px]">
            {profile.heroTitleTop}
            <br />
            {profile.heroTitleBottom}
          </h1>

          <p className="mt-1 bg-gradient-to-r from-[#4F46E5] via-[#3B82F6] to-[#0EA5E9] bg-clip-text font-sans text-[34px] font-extrabold leading-[1.15] tracking-tight text-transparent sm:text-[42px] lg:text-[48px]">
            {profile.heroHighlight}
          </p>

          {/* Status Pill */}
          <div className="mt-5 inline-flex flex-wrap items-center gap-3 rounded-full border border-emerald-200 bg-emerald-50/40 px-4 py-1.5 text-[12px] font-medium text-emerald-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {profile.availabilityText}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {profile.locationText}
            </span>
          </div>

          {/* Bio Paragraph */}
          <p className="mt-6 max-w-[540px] font-serif text-[16px] leading-[1.7] text-slate-600">
            Hello! I&apos;m{" "}
            <strong className="font-bold text-slate-900">Touch Sovannita</strong>,
            a passionate software developer from Cambodia. I transform complex
            ideas into clean, reliable, and user-friendly software using Spring
            Boot, Flutter, Python, and React.
          </p>

          {/* CTA Buttons */}
          <div className="mt-12 flex flex-wrap items-center gap-3.5 sm:mt-16">
            <button
              type="button"
              onClick={() => onNavigate("project")}
              className="inline-flex items-center gap-2.5 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-6 py-3 text-[14px] font-medium text-white shadow-sm transition hover:opacity-95 cursor-pointer"
            >
              <span>View Projects</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href={profile.resumeUrl}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F4F6FB] px-5 py-3 text-[14px] font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <Download className="h-4 w-4 text-indigo-600" />
              <span>Resume</span>
            </a>

            <button
              type="button"
              onClick={() => onNavigate("contact")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-[14px] font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <Mail className="h-4 w-4 text-slate-700" />
              <span>Contact</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
