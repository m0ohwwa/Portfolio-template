import React from "react";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPublicPortfolioData } from "@/lib/repositories/portfolio";
import { getPublicSectionFrameStyles } from "@/lib/repositories/section-frames";
import { getPublicWelcomeSettings } from "@/lib/repositories/welcome";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const [data, welcomeSettings, sectionFrames] = await Promise.all([
    getPublicPortfolioData(),
    getPublicWelcomeSettings(),
    getPublicSectionFrameStyles(),
  ]);

  return (
    <PortfolioShell
      data={data}
      welcomeSettings={welcomeSettings}
      sectionFrames={sectionFrames}
    />
  );
}
