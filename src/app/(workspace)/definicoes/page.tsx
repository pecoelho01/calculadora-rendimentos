"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { usePortfoliosContext } from "../_components/portfolios-provider";
import { useWorkspaceNavigation } from "../_components/use-workspace-navigation";
import {
  AccountSettings,
  type StorageUsage,
} from "./_components/account-settings";
import type { Portfolio } from "@/lib/types";

function countStorageUsage(portfolios: Portfolio[]): StorageUsage {
  const transactionCount = portfolios.reduce(
    (total, portfolio) => total + portfolio.orders.length,
    0,
  );

  return { portfolioCount: portfolios.length, transactionCount };
}

export default function AccountSettingsPage() {
  const {
    identity,
    message,
    saveState,
    hasAccountSnapshot,
    portfolios,
    ready,
    storageBroken,
    notify,
    reloadAccount,
    migrateLocal,
    exportBackup,
    accountControls,
    storageModeControls,
    accountFeedback,
  } = usePortfoliosContext();
  const { returnToPortfolioHref } = useWorkspaceNavigation();
  // While loading or after a read failure the counts are unknown, not zero.
  const isStorageReadable = ready && storageBroken === null;
  const usage = isStorageReadable ? countStorageUsage(portfolios) : null;

  async function reloadAccountData() {
    await reloadAccount();
  }

  return (
    <main className="content settings-page">
      <AccountSettings
        accountControls={accountControls}
        storageModeControls={storageModeControls}
        accountFeedback={accountFeedback}
        isAccountMode={identity !== null}
        message={message}
        saveState={saveState}
        canMigrate={hasAccountSnapshot && saveState !== "saving"}
        hasPortfolios={portfolios.length > 0}
        usage={usage}
        storageBroken={storageBroken !== null}
        onDismissMessage={() => notify("")}
        onReloadAccount={reloadAccountData}
        onMigrateLocal={migrateLocal}
        onExportBackup={exportBackup}
      >
        <div className="page-heading">
          <div>
            <h1>Definições da conta</h1>
            <p>Conta, armazenamento e preferências do teu espaço.</p>
          </div>
          <Link
            className="button secondary account-back"
            href={returnToPortfolioHref()}
          >
            <Icon name="arrow-left" /> Voltar às carteiras
          </Link>
        </div>
      </AccountSettings>
    </main>
  );
}
