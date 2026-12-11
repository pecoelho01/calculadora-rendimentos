"use client";

import { usePathname } from "next/navigation";
import { usePendingNavigation } from "./pending-navigation-provider";
import { usePortfoliosContext } from "./portfolios-provider";
import {
  PORTFOLIOS_PATH,
  portfolioIdFromPathname,
  portfolioPath,
  useRoutePortfolioId,
  workspaceViewFromPathname,
  type PortfolioSection,
} from "./workspace-routes";

/**
 * Navigation state shared by the sidebar and the mobile navigation: the
 * current view, the portfolio being shown and the links to each section.
 *
 * `view` and `currentPortfolio` follow the URL and drive `aria-current`.
 * `highlightedView` and `highlightedPortfolioId` already point to the
 * destination of a clicked link while its page is loading; they only style
 * the navigation controls.
 */
export function useWorkspaceNavigation() {
  const pathname = usePathname();
  const routePortfolioId = useRoutePortfolioId();
  const {
    portfolios,
    portfolio: selectedPortfolio,
    sectionSearches,
    lastPortfolioSection,
  } = usePortfoliosContext();

  const { pending, markPendingNavigation } = usePendingNavigation();

  const view = workspaceViewFromPathname(pathname);
  const routePortfolio = portfolios.find(
    (item) => item.id === routePortfolioId,
  );
  const currentPortfolio = routePortfolio ?? selectedPortfolio;

  const highlightedView = pending
    ? workspaceViewFromPathname(pending.targetPathname)
    : view;
  const pendingPortfolioId = pending
    ? portfolioIdFromPathname(pending.targetPathname)
    : undefined;
  const highlightedPortfolioId = pendingPortfolioId ?? currentPortfolio?.id;

  function sectionHref(section: PortfolioSection): string {
    if (!currentPortfolio) return PORTFOLIOS_PATH;

    return portfolioPath(
      currentPortfolio.id,
      section,
      sectionSearches[section],
    );
  }

  /** Keeps the current section when switching portfolio from the sidebar. */
  function portfolioHref(portfolioId: string): string {
    const section =
      view === "positions" || view === "transactions" ? view : "overview";

    return portfolioPath(portfolioId, section);
  }

  /** Returns from other pages to the portfolio section that was last open. */
  function returnToPortfolioHref(): string {
    return sectionHref(lastPortfolioSection);
  }

  return {
    view,
    highlightedView,
    highlightedPortfolioId,
    markPendingNavigation,
    currentPortfolio,
    sectionHref,
    portfolioHref,
    returnToPortfolioHref,
  };
}
