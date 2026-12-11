"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";
import { CreatePortfolioDialog } from "./create-portfolio-dialog";
import { MobileNavigation } from "./mobile-navigation";
import { usePortfoliosContext } from "./portfolios-provider";
import { RenamePortfolioDialog } from "./rename-portfolio-dialog";
import { useWorkspaceNavigation } from "./use-workspace-navigation";
import type { WorkspaceView } from "./workspace-routes";
import { WorkspaceSidebar } from "./workspace-sidebar";

/**
 * Frame shared by every workspace route: sidebar, mobile navigation and the
 * dialogs that do not depend on an open portfolio. Each route renders its own
 * content inside `.main-area`.
 */
export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const { ready, storageBroken } = usePortfoliosContext();
  const { view, currentPortfolio } = useWorkspaceNavigation();
  // Account settings stay reachable while portfolios load or need recovery.
  const isAccountView = view === "account";
  const isPortfolioView = view !== "notes" && !isAccountView;

  if (!ready && !isAccountView) return <LoadingScreen />;
  if (storageBroken !== null && !isAccountView)
    return <StorageRecoveryScreen />;

  return (
    <AppSidebar
      mobileTitle={mobileBarTitle(view, currentPortfolio?.name)}
      currency={isPortfolioView ? currentPortfolio?.currency : undefined}
      mobileNavigation={<MobileNavigation />}
      sidebar={<WorkspaceSidebar />}
    >
      <div className={`main-area view-${view}`}>{children}</div>
      <CreatePortfolioDialog />
      <RenamePortfolioDialog />
    </AppSidebar>
  );
}

/** Notes and settings name their section; portfolio pages name the portfolio. */
function mobileBarTitle(
  view: WorkspaceView,
  portfolioName: string | undefined,
): string {
  if (view === "notes") return "Notas explicativas";
  if (view === "account") return "Definições";

  return portfolioName ?? "As tuas carteiras";
}

function LoadingScreen() {
  const { accountControls, storageModeControls } = usePortfoliosContext();

  return (
    <main
      className="boot"
      aria-busy="true"
    >
      {accountControls}
      {storageModeControls}A abrir a tua carteira…
    </main>
  );
}

function StorageRecoveryScreen() {
  const {
    accountControls,
    storageModeControls,
    message,
    exportOriginalStorage,
    recoverStorage,
  } = usePortfoliosContext();

  return (
    <main className="boot">
      {storageModeControls}
      {accountControls ?? (
        <Link
          className="button secondary"
          href="/definicoes"
        >
          Aceder à conta
        </Link>
      )}
      <h1>Recuperar carteiras</h1>
      <p role="alert">{message}</p>
      <button onClick={exportOriginalStorage}>Exportar dados originais</button>
      <button onClick={() => void recoverStorage()}>Repor armazenamento</button>
    </main>
  );
}
