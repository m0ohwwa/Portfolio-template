"use client";

import React, { useState } from "react";
import {
  Cloud,
  Code2,
  Database,
  GitBranch,
  LayoutTemplate,
  Server,
  Smartphone,
  Wrench,
} from "lucide-react";
import { SKILL_CATEGORIES, SKILLS_DATA } from "@/features/portfolio/data/portfolio";
import { handleTabListKeyDown } from "@/shared/lib/keyboard-nav";
import type {
  SkillCategory,
  SkillCategoryId,
  SkillItem,
} from "@/features/portfolio/types/portfolio";

function renderCategoryIcon(id: SkillCategoryId) {
  const cls = "h-3.5 w-3.5";
  switch (id) {
    case "languages":
      return <Code2 className={cls} />;
    case "frontend":
      return <LayoutTemplate className={cls} />;
    case "backend":
      return <Server className={cls} />;
    case "database":
      return <Database className={cls} />;
    case "mobile":
      return <Smartphone className={cls} />;
    case "cloud-devops":
      return <Cloud className={cls} />;
    case "tools":
      return <Wrench className={cls} />;
    case "version-control":
      return <GitBranch className={cls} />;
  }
}

interface SkillsSectionProps {
  categories?: SkillCategory[];
  skills?: SkillItem[];
  onActivateSubBar?: () => void;
}

export function SkillsSection({
  categories = SKILL_CATEGORIES,
  skills = SKILLS_DATA,
  onActivateSubBar,
}: SkillsSectionProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<SkillCategoryId>(
    categories[0]?.id ?? "languages"
  );

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0];

  const filteredSkills = skills.filter(
    (skill) => skill.categoryId === activeCategoryId
  );

  return (
    <section
      aria-label="Skills"
      className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 sm:px-8"
    >
      {/* Skill Category Tabs */}
      <div
        role="tablist"
        data-tablist-container
        data-nav-bar="sub"
        aria-label="Skill Categories"
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {categories.map((category) => {
          const isActive = category.id === activeCategoryId;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              id={`skill-tab-${category.id}`}
              aria-controls="skill-tabpanel"
              data-tab-id={category.id}
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                onActivateSubBar?.();
                setActiveCategoryId(category.id);
              }}
              onKeyDown={(e) =>
                handleTabListKeyDown(
                  e,
                  categories.map((c) => c.id),
                  category.id,
                  (id) => {
                    onActivateSubBar?.();
                    setActiveCategoryId(id);
                  }
                )
              }
              className={`inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isActive
                  ? "rounded-full bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white shadow-sm"
                  : "rounded-full border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {renderCategoryIcon(category.id)}
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Column Skill Cards Grid */}
      <div
        id="skill-tabpanel"
        role="tabpanel"
        aria-labelledby={`skill-tab-${activeCategoryId}`}
        tabIndex={0}
        className="mt-7 grid grid-cols-1 content-start gap-4 md:grid-cols-2 lg:min-h-[470px] lg:grid-cols-3"
      >
        {filteredSkills.length > 0 ? (
          filteredSkills.map((skill) => (
            <article
              key={skill.id}
              className="relative flex h-full min-h-[144px] flex-col justify-between overflow-hidden rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]"
            >
              {skill.hasLeftAccent && (
                <span
                  className="absolute inset-y-2 left-0 w-[3px] rounded-r-full"
                  style={{ backgroundColor: skill.dotColor }}
                  aria-hidden="true"
                />
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: skill.dotColor }}
                    aria-hidden="true"
                  />
                  <h3 className="text-[16px] font-medium text-slate-900">
                    {skill.name}
                  </h3>
                </div>

                <span className="text-[12px] font-medium text-slate-500">
                  {skill.percentage}%
                </span>
              </div>

              <p className="mt-2.5 min-h-[38px] text-[12.5px] leading-[1.5] text-slate-600">
                {skill.description}
              </p>

              {/* Progress Bar */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${skill.percentage}%`,
                    background: skill.barColor,
                  }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[10.5px] text-slate-400">
                <span className="uppercase tracking-wide">
                  {activeCategory.shortLabel}
                </span>
                <span>{skill.proficiencyLevel}</span>
              </div>
            </article>
          ))
        ) : (
          <p
            role="status"
            className="col-span-full rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center text-sm text-slate-600"
          >
            No skills are available in this category yet.
          </p>
        )}
      </div>
    </section>
  );
}
