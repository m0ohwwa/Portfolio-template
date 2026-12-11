import React from "react";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPublicPortfolioData } from "@/lib/repositories/portfolio";
import { getPublicSectionFrameStyles } from "@/lib/repositories/section-frames";
import { getPublicSectionIcons } from "@/lib/repositories/section-icons";
import { getPublicWelcomeSettings } from "@/lib/repositories/welcome";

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