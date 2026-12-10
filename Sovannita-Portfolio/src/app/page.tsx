import React from "react";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPublicPortfolioData } from "@/lib/repositories/portfolio";
import { getPublicWelcomeSettings } from "@/lib/repositories/welcome";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const [data, welcomeSettings] = await Promise.all([
    getPublicPortfolioData(),
    getPublicWelcomeSettings(),
  ]);

  return <PortfolioShell data={data} welcomeSettings={welcomeSettings} />;
}
