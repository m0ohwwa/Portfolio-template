
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Navbar } from "@/features/portfolio/components/Navbar";
import { AboutSection } from "@/features/portfolio/components/sections/AboutSection";
import { ContactSection } from "@/features/portfolio/components/sections/ContactSection";
import { EducationSection } from "@/features/portfolio/components/sections/EducationSection";
import { ExperienceSection } from "@/features/portfolio/components/sections/ExperienceSection";
import { HeroSection } from "@/features/portfolio/components/sections/HeroSection";
import { ProjectsSection } from "@/features/portfolio/components/sections/ProjectsSection";
import { SkillsSection } from "@/features/portfolio/components/sections/SkillsSection";
import { NAV_ITEMS } from "@/features/portfolio/data/portfolio";
import type {
  PublicPortfolioBundle,
  SectionId,
} from "@/features/portfolio/types/portfolio";
import type { SectionFrameConfig } from "@/features/customization/types";
import type { WelcomeSettings } from "@/features/welcome/settings";
import { WelcomeIntro } from "@/features/welcome/components/WelcomeIntro";
import { FrameStyle } from "@/shared/components/FrameStyle";

interface PortfolioShellProps {
  data: PublicPortfolioBundle;
  welcomeSettings?: WelcomeSettings;
  sectionFrames?: Record<string, SectionFrameConfig>;
  sectionIcons?: Record<string, string>;
}

export function PortfolioShell({
  data,
  welcomeSettings,
  sectionFrames,
  sectionIcons,
}: PortfolioShellProps) {
  const [entered, setEntered] = useState(!welcomeSettings?.enabled);
  const [activeSection, setActiveSection] = useState<SectionId>("home");
  const [subBarActive, setSubBarActive] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const handleSelectSection = (section: SectionId) => {
    setActiveSection(section);
    setSubBarActive(false);
    window.requestAnimationFrame(() => mainRef.current?.focus());
  };

  useEffect(() => {
    if (entered && welcomeSettings?.enabled) {
      mainRef.current?.focus();
    }
  }, [entered, welcomeSettings?.enabled]);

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
      <div inert={!entered}>
        {entered && (
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-medium focus:text-indigo-700 focus:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            Skip to main content
          </a>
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

        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="pt-2"
        >
        {(() => {
          const activeFrame = sectionFrames?.[activeSection];
            const hasCustomFrame = false;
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
                  icons={sectionIcons}
                />
              )}
              {activeSection === "education" && (
                <EducationSection
                  education={data.education}
                  certificates={data.certificates}
                  icons={sectionIcons}
                />
              )}
              {activeSection === "project" && (
                <ProjectsSection
                  categories={data.projectCategories}
                  projects={data.projects}
                  onActivateSubBar={() => setSubBarActive(true)}
                />
              )}
              {activeSection === "experience" && (
                <ExperienceSection
                  experiences={data.experiences}
                  onActivateSubBar={() => setSubBarActive(true)}
                />
              )}
              {activeSection === "skill" && (
                <SkillsSection
                  categories={data.skillCategories}
                  skills={data.skills}
                  onActivateSubBar={() => setSubBarActive(true)}
                />
              )}
              {activeSection === "contact" && (
                <ContactSection
                  profile={data.profile}
                  socialLinks={data.socialLinks}
                  icons={sectionIcons}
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
    </div>
  );
}