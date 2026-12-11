import React, { useEffect, useState } from "react";
import { ArrowRight, Download, Mail } from "lucide-react";
import { PROFILE_DATA, SOCIAL_LINKS } from "@/features/portfolio/data/portfolio";
import type { ProfileData, SectionId, SocialLink } from "@/features/portfolio/types/portfolio";
import { SocialPlatformIcon } from "@/shared/components/BrandIcons";
import { FrameStyle } from "@/shared/components/FrameStyle";
import { getVideoEmbedUrl } from "@/shared/lib/hero-media";

interface HeroSectionProps {
  onNavigate: (section: SectionId) => void;
  profile?: ProfileData;
  socialLinks?: SocialLink[];
}

function renderSocialIcon(platform: SocialLink["platform"]) {
  return (
    <SocialPlatformIcon
      platform={platform}
      className={`h-5 w-5 ${platform === "github" ? "text-slate-800" : ""}`}
    />
  );
}

export function HeroSection({
  onNavigate,
  profile = PROFILE_DATA,
  socialLinks = SOCIAL_LINKS,
}: HeroSectionProps) {
  const [showThoughtBubble, setShowThoughtBubble] = useState(true);
  const heroSocials = socialLinks.filter(
    (s) => s.placement === "hero" || s.placement === "both"
  );

  useEffect(() => {
    let hideTimer: number | undefined;
    const resetTimer = window.setTimeout(() => {
      setShowThoughtBubble(true);
      hideTimer = window.setTimeout(() => {
        setShowThoughtBubble(false);
      }, (profile.heroThoughtDuration ?? 5) * 1000);
    }, 0);

    return () => {
      window.clearTimeout(resetTimer);
      if (hideTimer !== undefined) {
        window.clearTimeout(hideTimer);
      }
    };
  }, [
    profile.heroThoughtType,
    profile.heroThoughtText,
    profile.heroThoughtImageUrl,
    profile.heroThoughtDuration,
  ]);

  return (
    <section
      aria-label="Home"
      className="mx-auto max-w-[1160px] px-4 pt-4 pb-12 sm:px-8 lg:pt-8"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Avatar Frame + Social Links */}
        <div className="flex flex-col items-center lg:col-span-5">
          {(() => {
            const mediaUrl = profile.heroMediaUrl || profile.avatarUrl;
            const thoughtType = profile.heroThoughtType ?? "none";
            const thoughtText = profile.heroThoughtText?.trim();
            const thoughtImageUrl = profile.heroThoughtImageUrl?.trim();
            const hasThought =
              (thoughtType === "text" && Boolean(thoughtText)) ||
              (thoughtType === "image" && Boolean(thoughtImageUrl));
            const showThought = showThoughtBubble && hasThought;

            return (
              <div className="relative w-full max-w-[430px]">
                {showThought && (
                  <div
                    aria-label="Thought bubble"
                    className="absolute z-20 -right-4 top-12 w-max max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-[13px] text-slate-700 shadow-lg sm:-right-16 sm:top-12"
                  >
                    {thoughtType === "image" && thoughtImageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={thoughtImageUrl}
                        alt=""
                        className="h-auto w-auto max-h-[160px] max-w-[210px] rounded-xl object-contain"
                      />
                    ) : (
                      <p className="w-max max-w-[calc(100vw-4rem)] break-words font-medium leading-relaxed">
                        {thoughtText}
                      </p>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-4 left-10 h-4 w-4 rounded-full border-2 border-slate-200 bg-white"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-7 left-8 h-2.5 w-2.5 rounded-full border-2 border-slate-200 bg-white"
                    />
                  </div>
                )}

                <FrameStyle
                  shape={profile.heroFrameStyle}
                  shadow={profile.heroShadowStyle}
                  shadowColor={profile.heroShadowColor}
                  borderColor1={profile.heroBorderColor1}
                  borderColor2={profile.heroBorderColor2}
                  className="w-full aspect-square"
                  ariaLabel="Profile portrait"
                >
                  {mediaUrl &&
                    (profile.heroMediaUrl &&
                    profile.heroMediaType === "video" ? (
                      (() => {
                        const embedUrl = getVideoEmbedUrl(mediaUrl);
                        if (embedUrl) {
                          return (
                            <iframe
                              src={embedUrl}
                              title={profile.brandName}
                              className="h-full w-full border-0"
                              allow="autoplay; encrypted-media; picture-in-picture"
                              allowFullScreen
                            />
                          );
                        }
                        return (
                          <video
                            key={mediaUrl}
                            src={mediaUrl}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        );
                      })()
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={mediaUrl}
                        alt={profile.brandName}
                        className="h-full w-full object-cover"
                      />
                    ))}
                </FrameStyle>
              </div>
            );
          })()}

          {/* 4 Social Links Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            {heroSocials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target={social.platform === "phone" ? undefined : "_blank"}
                rel={
                  social.platform === "phone"
                    ? undefined
                    : "noopener noreferrer"
                }
                className="inline-flex items-center gap-2 rounded-sm text-[14px] font-medium text-slate-600 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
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
          <p className="mt-6 max-w-[540px] whitespace-pre-line font-serif text-[16px] leading-[1.7] text-slate-600">
            {profile.heroBio || PROFILE_DATA.heroBio}
          </p>

          {/* CTA Buttons */}
          <div className="mt-12 flex flex-wrap items-center gap-3.5 sm:mt-16">
            <button
              type="button"
              onClick={() => onNavigate("project")}
              className="inline-flex items-center gap-2.5 rounded-lg bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] px-6 py-3 text-[14px] font-medium text-white shadow-sm transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 cursor-pointer"
            >
              <span>View Projects</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href={profile.resumeUrl}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F4F6FB] px-5 py-3 text-[14px] font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <Download className="h-4 w-4 text-indigo-600" />
              <span>Resume</span>
            </a>

            <button
              type="button"
              onClick={() => onNavigate("contact")}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-[14px] font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 cursor-pointer"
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
