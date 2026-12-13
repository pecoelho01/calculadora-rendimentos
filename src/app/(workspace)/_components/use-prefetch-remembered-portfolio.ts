"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  readRememberedPortfolioId,
  type StorageMode,
} from "./last-portfolio-choice";
import { portfolioPath, readReturnUrl } from "./workspace-routes";

/**
 * Starts loading the overview route of the remembered portfolio while the
 * portfolios are still being read, so the redirect that follows does not wait
 * for a server round trip. Nothing is prefetched when a return link will be
 * opened instead. The request carries no portfolio data: portfolios
 * live in the browser and only the route shell is fetched.
 */
export function usePrefetchRememberedPortfolio(
  storageMode: StorageMode,
  enabled: boolean,
) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;

    const hasReturnLink = readReturnUrl(window.location) !== null;
    if (hasReturnLink) return;

    const rememberedId = readRememberedPortfolioId(storageMode);
    if (rememberedId) router.prefetch(portfolioPath(rememberedId));
  }, [enabled, router, storageMode]);
}
