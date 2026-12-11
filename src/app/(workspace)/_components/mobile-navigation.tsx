"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useWorkspaceNavigation } from "./use-workspace-navigation";
import { scrollToTop, type PortfolioSection } from "./workspace-routes";

const mobileSections: {
  section: PortfolioSection;
  icon: IconName;
  text: string;
}[] = [
  { section: "overview", icon: "overview", text: "Visão geral" },
  { section: "positions", icon: "positions", text: "Posições" },
  { section: "transactions", icon: "transactions", text: "Transações" },
];

export function MobileNavigation() {
  const { view, highlightedView, markPendingNavigation, sectionHref } =
    useWorkspaceNavigation();

  function handleNavigationClick(event: MouseEvent, href: string) {
    markPendingNavigation(event, href);
    scrollToTop();
  }

  return (
    <nav
      className="mobile-navigation no-print"
      aria-label="Navegação móvel"
    >
      {mobileSections.map((item) => {
        const href = sectionHref(item.section);

        return (
          <Link
            key={item.section}
            href={href}
            onClick={(event) => handleNavigationClick(event, href)}
            className={highlightedView === item.section ? "active" : undefined}
            aria-current={view === item.section ? "page" : undefined}
          >
            <Icon name={item.icon} />
            <span>{item.text}</span>
          </Link>
        );
      })}
      <Link
        href="/definicoes"
        onClick={(event) => markPendingNavigation(event, "/definicoes")}
        className={highlightedView === "account" ? "active" : undefined}
        aria-current={view === "account" ? "page" : undefined}
      >
        <Icon name="user" />
        <span>Conta</span>
      </Link>
    </nav>
  );
}
