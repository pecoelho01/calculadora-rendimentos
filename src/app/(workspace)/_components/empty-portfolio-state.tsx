"use client";

import { Icon } from "@/components/icon";
import { usePortfoliosContext } from "./portfolios-provider";

type EmptyPortfolioStateProps = {
  /** Without a portfolio the first step is creating one. */
  hasPortfolio: boolean;
  emptyItems: "positions" | "transactions";
};

function emptyStateContent(
  hasPortfolio: boolean,
  emptyItems: EmptyPortfolioStateProps["emptyItems"],
) {
  if (!hasPortfolio) {
    return {
      title: "Cria a tua primeira carteira",
      description:
        "Regista compras e vendas, ou importa o histórico a partir de um ficheiro CSV. Os cálculos de rentabilidade aparecem aqui.",
      primaryLabel: "Criar carteira",
    };
  }

  return {
    title:
      emptyItems === "positions"
        ? "Ainda não tens posições"
        : "Ainda não tens transações",
    description: "Adiciona a primeira transação ou importa um CSV.",
    primaryLabel: "Adicionar transação",
  };
}

export function EmptyPortfolioState({
  hasPortfolio,
  emptyItems,
}: EmptyPortfolioStateProps) {
  const { openModal, loadDemo } = usePortfoliosContext();
  const { title, description, primaryLabel } = emptyStateContent(
    hasPortfolio,
    emptyItems,
  );
  // Without a portfolio the state is the page's main section, right under h1.
  const Heading = hasPortfolio ? "h3" : "h2";

  function startFirstStep() {
    openModal(hasPortfolio ? "order" : "portfolio");
  }

  return (
    <div className={`empty-state ${hasPortfolio ? "" : "first-portfolio"}`}>
      <div className="empty-illustration">
        <Icon name={hasPortfolio ? "positions" : "wallet"} />
      </div>
      <Heading>{title}</Heading>
      <p>{description}</p>
      <div className="empty-state-actions">
        <button
          className="button primary no-print"
          onClick={startFirstStep}
        >
          <Icon name="plus" /> {primaryLabel}
        </button>
        <button
          className="button secondary no-print"
          onClick={() => void loadDemo()}
        >
          Criar carteira de exemplo
        </button>
      </div>
      <a
        className="template-link no-print"
        href="/modelo_site_ativos.csv"
        download
      >
        Descarregar modelo CSV
      </a>
    </div>
  );
}
