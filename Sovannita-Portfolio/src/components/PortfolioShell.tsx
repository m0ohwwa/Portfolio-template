"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import type { PublicPortfolioBundle } from "@/lib/repositories/portfolio";
import type { SectionId } from "@/types/portfolio";

interface PortfolioShellProps {
  data: PublicPortfolioBundle;
}

export function PortfolioShell({ data }: PortfolioShellProps) {
  const [activeSection, setActiveSection] = useState<SectionId>("home");

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        brandName={data.profile.brandName}
        brandSubtitle={data.profile.brandSubtitle}
      />

      <main className="pt-2">
        {activeSection === "home" && (
          <HeroSection
            onNavigate={setActiveSection}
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
          />
        )}
        {activeSection === "experience" && (
          <ExperienceSection experiences={data.experiences} />
        )}
        {activeSection === "skill" && (
          <SkillsSection
            categories={data.skillCategories}
            skills={data.skills}
          />
        )}
        {activeSection === "contact" && (
          <ContactSection
            profile={data.profile}
            socialLinks={data.socialLinks}
          />
        )}
      </main>
    </div>
  );
}
