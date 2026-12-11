"use client";

import { portfolioPath } from "@/app/(workspace)/_components/workspace-routes";
import { countOpenPositions } from "./format-values";
import { HoldingsPanel } from "./holdings-panel";
import { PositionsTable } from "./positions-table";
import { usePortfolioView } from "./portfolio-view-context";

/** "5 posições abertas · 1 fechada": the footer of the full list. */
function formatPositionStateCounts(openCount: number, closedCount: number) {
  const openLabel = openCount === 1 ? "posição aberta" : "posições abertas";
  const closedLabel = closedCount === 1 ? "fechada" : "fechadas";

  return `${openCount} ${openLabel} · ${closedCount} ${closedLabel}`;
}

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
  const closedCount = summary.positions.length - openCount;
  // The overview panel counts what is still held; the full list counts every
  // position, including closed ones, which its filters can show.
  const title = compact ? "Posições" : "As tuas posições";
  const countLabel = compact
    ? `${openCount} ${openCount === 1 ? "aberta" : "abertas"}`
    : String(summary.positions.length);
  const footerSummary = compact
    ? undefined
    : formatPositionStateCounts(openCount, closedCount);

  return (
    <HoldingsPanel
      title={title}
      countLabel={countLabel}
      showAllHref={showAllHref}
      emptyItems={compact ? "transactions" : "positions"}
      footerSummary={footerSummary}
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
