"use client";

import { portfolioPath } from "@/app/(workspace)/_components/workspace-routes";
import { countOpenPositions } from "./format-values";
import { HoldingsPanel } from "./holdings-panel";
import { PositionsTable } from "./positions-table";
import { usePortfolioView } from "./portfolio-view-context";

/** Positions list: compact in the overview, complete in `/posicoes`. */
export function PositionsHoldings({ compact = false }: { compact?: boolean }) {
  const {
    portfolio,
    summary,
    market,
    loading,
    search,
    setSearch,
    clearSearch,
  } = usePortfolioView();
  const showAllHref = compact
    ? portfolioPath(portfolio.id, "positions", search)
    : undefined;
  const openCount = countOpenPositions(summary.positions);
  // Only the overview badge counts what is still held; the full list already
  // shows its counts in the filter chips.
  const title = compact ? "Posições" : "As tuas posições";
  const countLabel = compact
    ? `${openCount} ${openCount === 1 ? "aberta" : "abertas"}`
    : undefined;

  return (
    <HoldingsPanel
      title={title}
      countLabel={countLabel}
      showAllHref={showAllHref}
      emptyItems={compact ? "transactions" : "positions"}
    >
      <PositionsTable
        key={portfolio.id}
        compact={compact}
        positions={summary.positions}
        orders={portfolio.orders}
        market={market}
        currency={portfolio.currency}
        loading={loading}
        search={search}
        onSearchChange={setSearch}
        onClearSearch={clearSearch}
      />
    </HoldingsPanel>
  );
}
