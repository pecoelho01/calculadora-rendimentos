"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyPortfolioState } from "@/app/(workspace)/_components/empty-portfolio-state";
import { scrollToTop } from "@/app/(workspace)/_components/workspace-routes";
import { ListSearch } from "./list-toolbar";
import { usePortfolioView } from "./portfolio-view-context";

type HoldingsPanelProps = {
  title: string;
  /** Short badge next to the title in the overview, such as "3 abertas". */
  countLabel?: string;
  /** Compact panel shown in the overview, with a link to the full list. */
  showAllHref?: string;
  emptyItems: "positions" | "transactions";
  /** Collapsed explanation shown under the table, such as how to read gains. */
  note?: ReactNode;
  children: ReactNode;
};

/** Searchable list panel shared by the positions and transactions tables. */
export function HoldingsPanel({
  title,
  countLabel,
  showAllHref,
  emptyItems,
  note,
  children,
}: HoldingsPanelProps) {
  const { portfolio, search, setSearch } = usePortfolioView();
  const isCompact = showAllHref !== undefined;
  const hasOrders = portfolio.orders.length > 0;

  return (
    <section className={`panel holdings ${isCompact ? "" : "holdings-list"}`}>
      <div className="panel-heading">
        <div>
          <h2>
            {title}
            {countLabel ? (
              <>
                {" "}
                <span className="count">{countLabel}</span>
              </>
            ) : null}
          </h2>
        </div>
        {/* The full lists carry the search in their own toolbar, next to
            the filters and the sort. */}
        {isCompact ? (
          <div className="table-actions no-print">
            <ListSearch
              value={search}
              onChange={setSearch}
            />
            <Link
              className="text-button overview-all"
              href={showAllHref}
              onClick={scrollToTop}
            >
              Ver todas <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : null}
      </div>
      {hasOrders ? (
        <div className="table-scroll">{children}</div>
      ) : (
        <EmptyPortfolioState
          hasPortfolio
          emptyItems={emptyItems}
        />
      )}
      {note}
      {/* On screen the currency is in the portfolio selector and the source
          in the toolbar; the report has neither, so it keeps this line. */}
      <div className="table-footer print-only">
        <span>
          Valores em {portfolio.currency} · Cotações sujeitas a atraso
        </span>
      </div>
    </section>
  );
}
