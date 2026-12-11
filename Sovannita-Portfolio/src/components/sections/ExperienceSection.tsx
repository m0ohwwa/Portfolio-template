"use client";

import React, { useState } from "react";
import { EXPERIENCE_DATA } from "@/data/portfolio";
import { handleTabListKeyDown } from "@/lib/ui/keyboard-nav";
import type { ExperienceItem } from "@/types/portfolio";

interface ExperienceSectionProps {
  experiences?: ExperienceItem[];
  onActivateSubBar?: () => void;
}

export function ExperienceSection({
  experiences = EXPERIENCE_DATA,
  onActivateSubBar,
}: ExperienceSectionProps) {
  const orderedExperiences = [...experiences].sort(
    (a, b) => (a.categoryOrder ?? 0) - (b.categoryOrder ?? 0)
  );
  const [activeId, setActiveId] = useState<string>(
    orderedExperiences[0]?.id ?? ""
  );

  const activeExperience =
    orderedExperiences.find((item) => item.id === activeId) ??
    orderedExperiences[0];

  if (!activeExperience) {
    return (
      <section
        aria-label="Experience"
        className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 text-center sm:px-8"
      >
        <p
          role="status"
          className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-sm text-slate-600"
        >
          Experience information is not available yet.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Experience"
      className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 sm:px-8"
    >
      {/* Experience Sub-navigation Pills */}
      <div
        role="tablist"
        data-tablist-container
        data-nav-bar="sub"
        aria-label="Experience Roles"
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {orderedExperiences.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`experience-tab-${item.id}`}
              aria-controls="experience-tabpanel"
              data-tab-id={item.id}
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                onActivateSubBar?.();
                setActiveId(item.id);
              }}
              onKeyDown={(e) =>
                handleTabListKeyDown(
                  e,
                  orderedExperiences.map((exp) => exp.id),
                  item.id,
                  (id) => {
                    onActivateSubBar?.();
                    setActiveId(id);
                  }
                )
              }
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Main Experience Card */}
      <div
        id="experience-tabpanel"
        role="tabpanel"
        aria-labelledby={`experience-tab-${activeExperience.id}`}
        tabIndex={0}
      >
        <article
          className={`mt-7 flex min-h-[430px] w-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_1px_3px_rgba(15,23,42,0.02)] sm:p-10${
            activeExperience.isLoadingCard ? " loading-card" : ""
          }`}
        >
          {activeExperience.isLoadingCard ? (
            <div className="my-auto flex flex-col items-center justify-center py-6 text-center">
              <h2 className="text-[42px] font-medium leading-tight text-[#0F172A] sm:text-[54px]">
                {activeExperience.roleTitle}
              </h2>
              <p className="mt-1 bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] bg-clip-text text-[36px] font-bold leading-tight text-transparent sm:text-[46px]">
                {activeExperience.companyName}
              </p>

              <video
                src="/videos/waiting.webm"
                autoPlay
                loop
                muted
                playsInline
                aria-label="Loading career experience animation"
                className="mt-6 h-44 w-auto max-w-full rounded-xl object-contain"
              />

              <p className="mt-5 text-[16px] text-slate-600">
                Still loading... unlike my career, which is in progress.
              </p>
            </div>
          ) : (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[28px] font-medium leading-snug text-[#0F172A] sm:text-[34px]">
                      {activeExperience.roleTitle}
                    </h2>
                    <p className="mt-0.5 text-[18px] font-normal text-[#4F46E5]">
                      {activeExperience.companyName}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-[14px] text-slate-500">
                      <span aria-hidden="true">•</span>
                      <span>{activeExperience.location}</span>
                    </p>
                  </div>

                  <span className="rounded-full border border-slate-200 bg-slate-50/70 px-6 py-2 text-[13px] font-medium text-slate-700">
                    {activeExperience.dateRange}
                  </span>
                </div>

                <ul className="mt-8 space-y-4">
                  {activeExperience.responsibilities.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3.5 text-[15px] leading-[1.65] text-slate-600"
                    >
                      <span
                        className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#10B981]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                {activeExperience.skillsUsed.map((skill) => (
                  <span
                    key={skill}
                    className="theme-tag rounded-lg border border-slate-200/70 bg-[#F1F5F9] px-5 py-2 text-[13px] text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
