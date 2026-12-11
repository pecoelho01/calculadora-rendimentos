"use client";

import { Icon } from "@/components/icon";
import { usePortfoliosContext } from "@/app/(workspace)/_components/portfolios-provider";
import { HoldingsPanel } from "../../_components/holdings-panel";
import { closeDetailsOnEscape } from "../../_components/list-toolbar";
import { usePortfolioView } from "../../_components/portfolio-view-context";
import { TransactionsTable } from "./transactions-table";

export function TransactionsHoldings() {
  const { deleteOrder, exportTransactionsCsv } = usePortfoliosContext();
  const { portfolio, summary, search, setSearch, clearSearch } =
    usePortfolioView();

  return (
    <HoldingsPanel
      title="Histórico de transações"
      emptyItems="transactions"
      note={<GainCalculationNote />}
    >
      <TransactionsTable
        key={portfolio.id}
        orders={portfolio.orders}
        orderGains={summary.orderGains}
        currency={portfolio.currency}
        search={search}
        onSearchChange={setSearch}
        onClearSearch={clearSearch}
        onExport={() => exportTransactionsCsv(portfolio.orders)}
        onDelete={(orderId) => void deleteOrder(portfolio, orderId)}
      />
    </HoldingsPanel>
  );
}

/** Gain rules in a collapsed note; the report expands it (see the chart note). */
function GainCalculationNote() {
  return (
    <details
      className="chart-methodology gain-note"
      onKeyDown={closeDetailsOnEscape}
    >
      <summary>
        <Icon name="info" />
        <span>Como ler os ganhos</span>
      </summary>
      <p className="fine-print">
        Compras: ganho total do lote (realizado + não realizado), % sobre o
        custo original. Vendas: ganho realizado, % sobre o custo vendido. Os
        ganhos das vendas já estão incluídos nas compras; não somar as duas
        vistas.
      </p>
    </details>
  );
}
