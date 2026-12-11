"use client";

import { PortfolioAllocationCard } from "../_charts/portfolio-allocation-card";
import { PortfolioValueChart } from "../_charts/portfolio-value-chart";
import { formatMoney, formatPercent, formatSignedMoney } from "./format-values";
import { PortfolioMetric } from "./portfolio-metric";
import { usePortfolioView } from "./portfolio-view-context";
import { PositionsHoldings } from "./positions-holdings";

export function PortfolioOverview() {
  const { portfolio, market } = usePortfolioView();

  return (
    <>
      <OverviewMetrics />
      <div className="charts-grid">
        <PortfolioValueChart
          key={portfolio.id}
          orders={portfolio.orders}
          market={market}
          currency={portfolio.currency}
        />
        <PortfolioAllocationCard />
      </div>
      <PositionsHoldings compact />
    </>
  );
}

function OverviewMetrics() {
  const { portfolio, summary } = usePortfolioView();
  const { currency } = portfolio;

  // The portfolio value carries no percentage: next to the total it would
  // read as the total return, which is the next card (ROI on all purchases).
  return (
    <div className="metrics">
      <PortfolioMetric
        label="Valor da carteira"
        icon="wallet"
        value={formatMoney(summary.value, currency)}
        featured
        detail="Posições abertas, a preços de mercado"
      />
      <PortfolioMetric
        label="Rentabilidade total"
        icon="trend"
        value={formatPercent(summary.roi)}
        trend={summary.gain}
        highlight={{
          text: formatSignedMoney(summary.gain, currency),
          trend: summary.gain,
        }}
        detail="Ganho e ROI total"
      />
      <PortfolioMetric
        label="Ganho realizado"
        icon="check"
        value={formatSignedMoney(summary.realized, currency)}
        trend={summary.realized}
      />
      <PortfolioMetric
        label="Compras acumuladas"
        icon="cart"
        value={formatMoney(summary.invested, currency)}
      />
    </div>
  );
}
