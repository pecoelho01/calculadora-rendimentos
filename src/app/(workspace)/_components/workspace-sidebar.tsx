"use client";

import Link from "next/link";
import { useMemo, type MouseEvent } from "react";
import { calculatePortfolio } from "@/lib/portfolio/portfolio";
import type { Portfolio } from "@/lib/types";
import { Icon, type IconName } from "@/components/icon";
import { usePortfoliosContext } from "./portfolios-provider";
import { SidebarPortfolioLink } from "./sidebar-portfolio-link";
import { useWorkspaceNavigation } from "./use-workspace-navigation";
import { scrollToTop, type WorkspaceView } from "./workspace-routes";

type SidebarNavigationItem = {
  view: Exclude<WorkspaceView, "account">;
  icon: IconName;
  text: string;
};

const sidebarNavigation: SidebarNavigationItem[] = [
  { view: "overview", icon: "overview", text: "Visão geral" },
  { view: "positions", icon: "positions", text: "Posições" },
  { view: "transactions", icon: "transactions", text: "Transações" },
  { view: "notes", icon: "info", text: "Notas explicativas" },
];

export function WorkspaceSidebar() {
  const {
    portfolios,
    ready,
    storageBroken,
    identity,
    sidebarAccountControls,
    openModal,
    startRename,
    clearSectionSearches,
  } = usePortfoliosContext();
  const {
    view,
    highlightedView,
    highlightedPortfolioId,
    markPendingNavigation,
    currentPortfolio,
    sectionHref,
    portfolioHref,
  } = useWorkspaceNavigation();
  const openPositionsCount = useOpenPositionsCount(currentPortfolio);
  const portfoliosLocked = !ready || storageBroken !== null;

  function hrefFor(item: SidebarNavigationItem): string {
    if (item.view === "notes") return "/notas";

    return sectionHref(item.view);
  }

  return (
    <>
      <PrimaryNavigation
        view={view}
        highlightedView={highlightedView}
        openPositionsCount={openPositionsCount}
        hrefFor={hrefFor}
        onNavigate={markPendingNavigation}
      />
      <div className="sidebar-portfolios">
        <div className="side-heading">
          <span>CARTEIRAS</span>
          <button
            aria-label="Criar carteira"
            disabled={portfoliosLocked}
            onClick={() => openModal("portfolio")}
          >
            <Icon name="plus" />
          </button>
        </div>
        {portfolios.map((item) => (
          <SidebarPortfolioLink
            key={item.id}
            portfolio={item}
            href={portfolioHref(item.id)}
            selected={highlightedPortfolioId === item.id}
            current={currentPortfolio?.id === item.id}
            disabled={portfoliosLocked}
            onSelect={clearSectionSearches}
            onNavigate={markPendingNavigation}
            onRename={startRename}
          />
        ))}
      </div>
      <div className="sidebar-bottom">
        <StorageModeBadge isAccountMode={identity !== null} />
        <AccountSettingsLink
          isHighlighted={highlightedView === "account"}
          isCurrent={view === "account"}
          onNavigate={markPendingNavigation}
        />
        {sidebarAccountControls}
        <a
          href="https://github.com/pecoelho01"
          target="_blank"
          rel="noreferrer"
        >
          Feito por Pedro <Icon name="external" />
        </a>
      </div>
    </>
  );
}

type PrimaryNavigationProps = {
  view: WorkspaceView;
  highlightedView: WorkspaceView;
  openPositionsCount: number;
  hrefFor: (item: SidebarNavigationItem) => string;
  onNavigate: (event: MouseEvent, href: string) => void;
};

function PrimaryNavigation({
  view,
  highlightedView,
  openPositionsCount,
  hrefFor,
  onNavigate,
}: PrimaryNavigationProps) {
  function handleClick(event: MouseEvent, href: string) {
    onNavigate(event, href);
    scrollToTop();
  }

  return (
    <nav aria-label="Navegação principal">
      {sidebarNavigation.map((item) => {
        const href = hrefFor(item);
        const isHighlighted = highlightedView === item.view;
        const isCurrent = view === item.view;
        const primaryClass =
          item.view === "notes" ? "" : "sidebar-primary-link";

        return (
          <Link
            key={item.view}
            href={href}
            className={`nav-item ${primaryClass} ${isHighlighted ? "active" : ""}`}
            aria-label={item.text}
            title={item.text}
            onClick={(event) => handleClick(event, href)}
            aria-current={isCurrent ? "page" : undefined}
          >
            <Icon name={item.icon} />
            <span className="nav-label">{item.text}</span>
            {item.view === "positions" ? (
              <small aria-hidden="true">{openPositionsCount}</small>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

type AccountSettingsLinkProps = {
  isHighlighted: boolean;
  isCurrent: boolean;
  onNavigate: (event: MouseEvent, href: string) => void;
};

function AccountSettingsLink({
  isHighlighted,
  isCurrent,
  onNavigate,
}: AccountSettingsLinkProps) {
  return (
    <Link
      className={`nav-item ${isHighlighted ? "active" : ""}`}
      href="/definicoes"
      onClick={(event) => onNavigate(event, "/definicoes")}
      aria-current={isCurrent ? "page" : undefined}
    >
      <Icon name="shield" />
      <span className="nav-label">Definições da conta</span>
    </Link>
  );
}

/** Where the portfolios are kept; the local and account modes never sync. */
function StorageModeBadge({ isAccountMode }: { isAccountMode: boolean }) {
  const label = isAccountMode ? "Modo conta" : "Modo local";
  const detail = isAccountMode
    ? "Guardado na tua conta."
    : "Guardado neste navegador.";

  return (
    <div className="local-badge">
      <Icon name="shield" />
      <div>
        <strong>{label}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}

/** Counts open positions from the orders alone; market prices are not needed. */
function useOpenPositionsCount(portfolio: Portfolio | undefined): number {
  const orders = portfolio?.orders;
  const currency = portfolio?.currency ?? "EUR";

  return useMemo(() => {
    if (!orders) return 0;

    const summary = calculatePortfolio(orders, {}, currency);

    return summary.positions.filter((position) => position.shares > 0).length;
  }, [orders, currency]);
}
