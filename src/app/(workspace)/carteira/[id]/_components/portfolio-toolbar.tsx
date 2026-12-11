"use client";

import { useRouter } from "next/navigation";
import type { ChangeEvent, ReactNode } from "react";
import type { Portfolio } from "@/lib/types";
import { Icon } from "@/components/icon";
import { usePortfoliosContext } from "@/app/(workspace)/_components/portfolios-provider";
import {
  portfolioPath,
  type PortfolioSection,
} from "@/app/(workspace)/_components/workspace-routes";

type PortfolioToolbarProps = {
  portfolio: Portfolio;
  section: PortfolioSection;
  loadingPrices: boolean;
  dataMenu: ReactNode;
};

/**
 * Top of every portfolio page: selector, price refresh, market source and the
 * data menu. Only the portfolio context is printed. On small screens the data
 * menu is pinned inside the mobile top bar.
 */
export function PortfolioToolbar({
  portfolio,
  section,
  loadingPrices,
  dataMenu,
}: PortfolioToolbarProps) {
  const router = useRouter();
  const { portfolios, ready, requestRefresh, clearSectionSearches } =
    usePortfoliosContext();
  const refreshLabel = loadingPrices ? "A obter cotações…" : "Atualizar preços";

  function openSelectedPortfolio(event: ChangeEvent<HTMLSelectElement>) {
    clearSectionSearches();
    router.push(portfolioPath(event.target.value, section));
  }

  return (
    <div className="portfolio-toolbar">
      <div className="portfolio-context">
        <label className="portfolio-selector no-print">
          <Icon name="wallet" />
          <span
            className="portfolio-selection-label"
            aria-hidden="true"
          >
            <strong>{portfolio.name}</strong>
            <span className="currency-badge">{portfolio.currency}</span>
          </span>
          <Icon name="chevron" />
          <select
            aria-label="Selecionar carteira"
            value={portfolio.id}
            disabled={!ready}
            onChange={openSelectedPortfolio}
          >
            {portfolios.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.name} · {item.currency}
              </option>
            ))}
          </select>
        </label>
        <span className="portfolio-print-context">
          <strong>{portfolio.name}</strong>
          <span className="currency-tag">Moeda: {portfolio.currency}</span>
        </span>
      </div>
      <button
        type="button"
        className="refresh-prices no-print"
        aria-label={refreshLabel}
        title={refreshLabel}
        aria-busy={loadingPrices}
        disabled={loadingPrices || !portfolio.orders.length}
        onClick={requestRefresh}
      >
        <Icon name="refresh" />
      </button>
      <span
        className="market-source no-print"
        title="Cotações do Yahoo Finance, sujeitas a atraso"
      >
        <Icon name="clock" />
        <span className="market-source-name">Yahoo Finance</span>
        <span className="visually-hidden"> · cotações sujeitas a atraso</span>
      </span>
      {dataMenu}
    </div>
  );
}
