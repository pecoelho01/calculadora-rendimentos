"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { readLastPortfolioIds, writeLastPortfolioId } from "@/lib/storage";
import { NoPortfoliosView } from "../_components/no-portfolios-view";
import { usePendingNavigation } from "../_components/pending-navigation-provider";
import { usePortfoliosContext } from "../_components/portfolios-provider";
import { portfolioPath } from "../_components/workspace-routes";

/**
 * `/carteira` opens the last portfolio used in this storage mode, or shows the
 * empty state when there is none. The redirect runs in the browser because
 * the portfolios only exist there.
 */
export default function PortfoliosPage() {
  const router = useRouter();
  const { portfolios, ready, storageBroken, identity } = usePortfoliosContext();
  const { pending } = usePendingNavigation();
  const hasPortfolios = portfolios.length > 0;

  // A link the user already clicked must not be overridden by this redirect.
  // The URL only changes when that navigation commits, so the pending mark
  // set by the navigation links is the reliable signal.
  const userIsNavigating = pending !== null;

  useEffect(() => {
    if (!ready || storageBroken !== null || !hasPortfolios) return;
    if (userIsNavigating) return;

    const storageMode = identity ? "account" : "local";
    const rememberedIds = readLastPortfolioIds();
    const lastId = rememberedIds?.[storageMode];
    const portfolio =
      portfolios.find((item) => item.id === lastId) ?? portfolios[0];

    writeLastPortfolioId(storageMode, portfolio.id);
    // Keeps query parameters such as auth callbacks for the next page.
    router.replace(`${portfolioPath(portfolio.id)}${window.location.search}`);
  }, [
    hasPortfolios,
    identity,
    portfolios,
    ready,
    router,
    storageBroken,
    userIsNavigating,
  ]);

  if (hasPortfolios) return null;

  return <NoPortfoliosView />;
}
