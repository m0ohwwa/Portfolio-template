import React from "react";
import { PortfolioShell } from "@/features/portfolio/components/PortfolioShell";
import { getPublicPortfolioData } from "@backend/services/portfolio";
import { getPublicSectionFrameStyles } from "@backend/services/customization/section-frames";
import { getPublicSectionIcons } from "@backend/services/customization/section-icons";
import { getPublicWelcomeSettings } from "@backend/services/welcome";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const [data, welcomeSettings, sectionFrames, sectionIcons] = await Promise.all([
    getPublicPortfolioData(),
    getPublicWelcomeSettings(),
    getPublicSectionFrameStyles(),
    getPublicSectionIcons(),
  ]);

  return (
    <PortfolioShell
      data={data}
      welcomeSettings={welcomeSettings}
      sectionFrames={sectionFrames}
      sectionIcons={sectionIcons}
    />
  );
}