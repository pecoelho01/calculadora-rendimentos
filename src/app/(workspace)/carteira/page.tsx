"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { NoPortfoliosView } from "../_components/no-portfolios-view";
import {
  chooseAndRememberPortfolioPath,
  storageModeFor,
} from "../_components/last-portfolio-choice";
import { usePendingNavigation } from "../_components/pending-navigation-provider";
import { usePortfoliosContext } from "../_components/portfolios-provider";
import { usePrefetchRememberedPortfolio } from "../_components/use-prefetch-remembered-portfolio";

/**
 * `/carteira` opens the last portfolio used in this storage mode, or shows the
 * empty state when there is none. The redirect runs in the browser because
 * the portfolios only exist there.
 */
export default function PortfoliosPage() {
  const router = useRouter();
  const { portfolios, ready, storageBroken, identity } = usePortfoliosContext();
  const { pending } = usePendingNavigation();
  // A string, unlike `identity`, is stable between renders.
  const storageMode = storageModeFor(identity);
  const hasPortfolios = portfolios.length > 0;

  // A link the user already clicked must not be overridden by this redirect.
  // The URL only changes when that navigation commits, so the pending mark
  // set by the navigation links is the reliable signal.
  const userIsNavigating = pending !== null;

  usePrefetchRememberedPortfolio(storageMode, !userIsNavigating);

  useEffect(() => {
    if (!ready || storageBroken !== null || !hasPortfolios) return;
    if (userIsNavigating) return;

    const path = chooseAndRememberPortfolioPath(portfolios, storageMode);
    if (!path) return;

    // Keeps query parameters such as auth callbacks for the next page.
    router.replace(`${path}${window.location.search}`);
  }, [
    hasPortfolios,
    portfolios,
    ready,
    router,
    storageBroken,
    storageMode,
    userIsNavigating,
  ]);

  if (hasPortfolios) return null;

  return <NoPortfoliosView />;
}
