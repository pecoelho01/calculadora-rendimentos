"use client";

import { formatChartMonth } from "@/lib/chart-period";
import { chronological } from "@/lib/validation";
import type { Order } from "@/lib/types";
import {
  formatMoney,
  formatSignedMoney,
} from "../../_components/format-values";
import { PortfolioMetric } from "../../_components/portfolio-metric";
import { usePortfolioView } from "../../_components/portfolio-view-context";

/** "Desde jan 2024": month and year of the earliest order, or none. */
function formatFirstOrderMonth(orders: Order[]): string | undefined {
  const [firstOrder] = chronological(orders);
  if (!firstOrder) return undefined;

  const firstOrderTimestamp = Date.parse(`${firstOrder.date}T00:00:00Z`);

  return `Desde ${formatChartMonth(firstOrderTimestamp)}`;
}

export function TransactionsSummary() {
  const { portfolio, summary } = usePortfolioView();
  const { orders, currency } = portfolio;
  const buyCount = orders.filter((order) => order.type === "buy").length;
  const sellCount = orders.filter((order) => order.type === "sell").length;
  const hasSales = sellCount > 0;
  const realizedHighlight = hasSales
    ? {
        text: formatSignedMoney(summary.realized, currency),
        trend: summary.realized,
      }
    : undefined;
  // Without sales the zero count says it all; no note is needed.
  const salesDetail = hasSales
    ? `· ${formatMoney(summary.received, currency)} recebidos`
    : undefined;

  // The sale count stays neutral; only the realized gain is coloured, so a
  // number of sales never reads as a loss.
  return (
    <div
      className="summary-strip"
      aria-label="Resumo das transações"
    >
      <PortfolioMetric
        label="Total de transações"
        icon="list"
        value={String(orders.length)}
        detail={formatFirstOrderMonth(orders)}
      />
      <PortfolioMetric
        label="Compras"
        icon="arrow-down-right"
        value={String(buyCount)}
        detail={`${formatMoney(summary.invested, currency)} investidos`}
      />
      <PortfolioMetric
        label="Vendas"
        icon="arrow-up-right"
        value={String(sellCount)}
        highlight={realizedHighlight}
        detail={salesDetail}
      />
    </div>
  );
}
