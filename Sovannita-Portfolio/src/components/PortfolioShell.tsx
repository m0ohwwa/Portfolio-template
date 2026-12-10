"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { NAV_ITEMS } from "@/data/portfolio";
import type { PublicPortfolioBundle } from "@/lib/repositories/portfolio";
import type { SectionFrameConfig } from "@/lib/repositories/section-frames";
import type { SectionId } from "@/types/portfolio";
import type { WelcomeSettings } from "@/lib/welcome-settings";
import { WelcomeIntro } from "@/components/WelcomeIntro";
import { FrameStyle } from "@/components/ui/FrameStyle";

interface PortfolioShellProps {
  data: PublicPortfolioBundle;
  welcomeSettings?: WelcomeSettings;
  sectionFrames?: Record<string, SectionFrameConfig>;
}

export function PortfolioShell({
  data,
  welcomeSettings,
  sectionFrames,
}: PortfolioShellProps) {
  const [entered, setEntered] = useState(!welcomeSettings?.enabled);
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [subBarActive, setSubBarActive] = useState(false);

  const handleSelectSection = (section: SectionId) => {
    setActiveSection(section);
    setSubBarActive(false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key !== "ArrowLeft" &&
        e.key !== "ArrowRight" &&
        e.key !== "ArrowUp" &&
        e.key !== "ArrowDown"
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable ||
        target.closest('[role="dialog"]')
      ) {
        return;
      }

      if (e.key === "ArrowDown") {
        if (!target.closest('[data-nav-bar="sub"]')) {
          const activeSubTab = document.querySelector<HTMLElement>(
            '[data-nav-bar="sub"] [aria-selected="true"]'
          );
          if (activeSubTab) {
            e.preventDefault();
            setSubBarActive(true);
            activeSubTab.focus();
          }
        }
        return;
      }

      if (e.key === "ArrowUp") {
        if (target.closest('[data-nav-bar="sub"]') || subBarActive) {
          const activeMainTab = document.querySelector<HTMLElement>(
            '[data-nav-bar="main"] [aria-current="page"]'
          );
          e.preventDefault();
          setSubBarActive(false);
          activeMainTab?.focus();
        }
        return;
      }

      if (target.closest('[role="tablist"]')) {
        return;
      }

      const ids = NAV_ITEMS.map((item) => item.id);
      const currentIdx = ids.indexOf(activeSection);
      if (currentIdx === -1) return;

      e.preventDefault();
      const nextIdx =
        e.key === "ArrowRight"
          ? (currentIdx + 1) % ids.length
          : (currentIdx - 1 + ids.length) % ids.length;
      handleSelectSection(ids[nextIdx]);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSection, subBarActive]);

  return (
    <div className="min-h-screen text-slate-900">
      {!entered && welcomeSettings?.enabled && (
        <WelcomeIntro
          settings={welcomeSettings}
          onEnter={() => setEntered(true)}
        />
      )}
      <Navbar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        brandName={data.profile.brandName}
        brandSubtitle={data.profile.brandSubtitle}
        avatarUrl={data.profile.avatarUrl}
        avatarFrameStyle={data.profile.navbarFrameStyle}
        avatarShadowStyle={data.profile.navbarShadowStyle}
        avatarShadowColor={data.profile.navbarShadowColor}
      />

      <main className="pt-2">
        {(() => {
          const activeFrame = sectionFrames?.[activeSection];
          const hasCustomFrame =
            activeSection !== "home" &&
            activeSection !== "skill" &&
            activeFrame &&
            (activeFrame.frameStyle !== "none" ||
              activeFrame.shadowStyle !== "none");

          const sectionContent = (
            <>
              {activeSection === "home" && (
                <HeroSection
                  onNavigate={handleSelectSection}
                  profile={data.profile}
                  socialLinks={data.socialLinks}
                />
              )}
              {activeSection === "about" && (
                <AboutSection
                  aboutParagraphs={data.profile.aboutParagraphs}
                  languages={data.languages}
                />
              )}
              {activeSection === "education" && (
                <EducationSection
                  education={data.education}
                  certificates={data.certificates}
                />
              )}
              {activeSection === "project" && (
                <ProjectsSection
                  categories={data.projectCategories}
                  projects={data.projects}
                  showActivePill={subBarActive}
                  onActivateSubBar={() => setSubBarActive(true)}
                />
              )}
              {activeSection === "experience" && (
                <ExperienceSection
                  experiences={data.experiences}
                  showActivePill={subBarActive}
                  onActivateSubBar={() => setSubBarActive(true)}
                />
              )}
              {activeSection === "skill" && (
                <SkillsSection
                  categories={data.skillCategories}
                  skills={data.skills}
                  showActivePill={subBarActive}
                  onActivateSubBar={() => setSubBarActive(true)}
                />
              )}
              {activeSection === "contact" && (
                <ContactSection
                  profile={data.profile}
                  socialLinks={data.socialLinks}
                />
              )}
            </>
          );

          if (!hasCustomFrame || !activeFrame) {
            return sectionContent;
          }

          return (
            <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
              <FrameStyle
                shape={activeFrame.frameStyle}
                shadow={activeFrame.shadowStyle}
                shadowColor={activeFrame.shadowColor}
                borderColor1={activeFrame.borderColor1}
                borderColor2={activeFrame.borderColor2}
                className="w-full"
                innerClassName="block"
              >
                {sectionContent}
              </FrameStyle>
            </div>
          );
        })()}
      </main>
    </div>
  );
}