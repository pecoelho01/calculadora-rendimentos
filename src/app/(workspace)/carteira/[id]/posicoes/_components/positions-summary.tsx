"use client";

import {
  countOpenPositions,
  formatMoney,
  formatPercent,
  formatSignedMoney,
} from "../../_components/format-values";
import { PortfolioMetric } from "../../_components/portfolio-metric";
import { usePortfolioView } from "../../_components/portfolio-view-context";

export function PositionsSummary() {
  const { portfolio, summary } = usePortfolioView();
  const { currency } = portfolio;
  const openPositionsCount = countOpenPositions(summary.positions);
  const tradedAssetsCount = summary.positions.length;
  const tradedAssetsLabel =
    tradedAssetsCount === 1 ? "ativo negociado" : "ativos negociados";

  // openRoi is the unrealized gain over the FIFO cost of the open lots; it is
  // shown only here, next to that gain, never as the portfolio's total return.
  return (
    <div
      className="summary-strip"
      aria-label="Resumo das posições"
    >
      <PortfolioMetric
        label="Posições abertas"
        value={String(openPositionsCount)}
        detail={`de ${tradedAssetsCount} ${tradedAssetsLabel}`}
      />
      <PortfolioMetric
        label="Valor atual"
        value={formatMoney(summary.value, currency)}
        detail="Ao preço de mercado"
      />
      <PortfolioMetric
        label="Ganho não realizado"
        value={formatSignedMoney(summary.unrealized, currency)}
        trend={summary.unrealized}
        highlight={{
          text: formatPercent(summary.openRoi),
          trend: summary.openRoi,
        }}
        detail="Face ao custo FIFO"
      />
    </div>
  );
}
