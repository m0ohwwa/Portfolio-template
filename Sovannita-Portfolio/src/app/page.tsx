import React from "react";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getPublicPortfolioData } from "@/lib/repositories/portfolio";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const data = await getPublicPortfolioData();
  return <PortfolioShell data={data} />;
}
