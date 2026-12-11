import React from "react";
import { LANGUAGES_DATA, PROFILE_DATA } from "@/features/portfolio/data/portfolio";
import type { LanguageItem } from "@/features/portfolio/types/portfolio";
import { FrameStyle } from "@/shared/components/FrameStyle";

const DEFAULT_AVATAR_URL =
  "https://i.pinimg.com/736x/73/4c/60/734c6087bfd6343d276e95a3bca12ab9.jpg";

interface AboutSectionProps {
  aboutParagraphs?: string[];
  languages?: LanguageItem[];
  icons?: Record<string, string>;
}

export function AboutSection({
  aboutParagraphs = PROFILE_DATA.aboutParagraphs,
  languages = LANGUAGES_DATA,
  icons = {},
}: AboutSectionProps) {
  return (
    <section
      aria-label="About"
      className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 sm:px-8"
    >
      <div className="space-y-6">
        {/* Card 1: About Me */}
        <FrameStyle
          shape="rounded"
          shadow="soft"
          shadowColor="#4F46E5"
          className="w-full"
          innerClassName="h-full w-full"
        >
          <article className="rounded-2xl border border-slate-200/90 bg-white px-6 py-7 shadow-[0_1px_3px_rgba(15,23,42,0.02)] sm:px-10 sm:py-8">
            <div className="flex items-center gap-3.5">
              <span
                className="h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-[#EEF2FF]"
                aria-hidden="true"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={icons["about-avatar"] || DEFAULT_AVATAR_URL}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </span>
              <h2 className="font-serif text-[20px] font-semibold text-slate-900">
                About Me
              </h2>
            </div>

            <div className="mt-5 space-y-4 text-[15px] leading-[1.68] text-slate-600">
              {aboutParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </article>
        </FrameStyle>

        {/* Card 2: Language Proficiency */}
        <FrameStyle
          shape="rounded"
          shadow="soft"
          shadowColor="#4F46E5"
          className="w-full"
          innerClassName="h-full w-full"
        >
          <article className="rounded-2xl border border-slate-200/90 bg-white px-6 py-7 shadow-[0_1px_3px_rgba(15,23,42,0.02)] sm:px-10 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#ECFEFF] text-[14px] font-semibold text-[#0891B2]"
                  aria-hidden="true"
                >
                  {icons["about-language"] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={icons["about-language"]}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    "文A"
                  )}
                </span>
                <div>
                  <h2 className="text-[18px] font-semibold text-slate-900">
                    Language Proficiency
                  </h2>
                  <p className="text-[13px] text-slate-500">
                    Bilingual communication skills
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-cyan-200 bg-cyan-50/70 px-4 py-1 text-[12px] font-medium text-cyan-600">
                {languages.length} Languages
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {languages.map((lang) => (
                <div
                  key={lang.id}
                  className="rounded-xl border border-slate-200/90 bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-4 w-4 rounded-full border-2 border-cyan-400"
                        aria-hidden="true"
                      />
                      <h3 className="text-[16px] font-medium text-slate-900">
                        {lang.name}
                      </h3>
                      {lang.subtitle && (
                        <span className="text-[13px] text-slate-500">
                          {lang.subtitle}
                        </span>
                      )}
                    </div>

                    <span className="theme-tag rounded-md bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-medium text-[#4F46E5]">
                      {lang.badgeLabel}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${lang.percentage}%`,
                        background:
                          "linear-gradient(90deg, #6366F1 0%, #3B82F6 100%)",
                      }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[12px] text-slate-500">
                    <span>{lang.proficiencyLabel}</span>
                    <span>{lang.percentage}%</span>
                  </div>

                  <p className="mt-3 text-[13px] leading-[1.55] text-slate-600">
                    {lang.description}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </FrameStyle>
      </div>
    </section>
  );
}
