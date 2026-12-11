import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { ChartPeriodSelector } from "@/components/chart-period/chart-period-selector";
import { PositionsPeriodSelector } from "@/components/positions-period/positions-period-selector";
import { ThemePicker } from "@/components/theme/theme-picker";

type AccountSettingsProps = {
  children?: ReactNode;
  accountControls?: ReactNode;
  storageModeControls?: ReactNode;
  accountFeedback?: ReactNode;
  isAccountMode: boolean;
  message: string;
  saveState: "saving" | "saved" | "error";
  canMigrate: boolean;
  hasPortfolios: boolean;
  /** Null while portfolios load or cannot be read: the counts are unknown. */
  usage: StorageUsage | null;
  storageBroken: boolean;
  onDismissMessage: () => void;
  onReloadAccount: () => Promise<void>;
  onMigrateLocal: () => Promise<void>;
  onExportBackup: () => void;
};

export type StorageUsage = {
  portfolioCount: number;
  transactionCount: number;
};

const saveStatusLabels = {
  saving: "A guardar ou carregar carteiras…",
  error:
    "Erro ao guardar ou carregar. Verifica o aviso e recarrega os dados antes de repetir.",
  saved: "Guardado na conta",
};

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function usageLabel(usage: StorageUsage | null) {
  // Unknown counts must never read as an empty storage.
  if (!usage) return "Indisponível";

  const portfolios = countLabel(usage.portfolioCount, "carteira", "carteiras");
  const transactions = countLabel(
    usage.transactionCount,
    "transação",
    "transações",
  );
  return `${portfolios} · ${transactions}`;
}

type StorageCardProps = {
  isAccountMode: boolean;
  storageModeControls?: ReactNode;
  usage: StorageUsage | null;
  saveState: AccountSettingsProps["saveState"];
  canMigrate: boolean;
  hasPortfolios: boolean;
  onReloadAccount: () => Promise<void>;
  onMigrateLocal: () => Promise<void>;
  onExportBackup: () => void;
};

/**
 * Where the portfolios are kept, how many there are and the backup export.
 * Both modes share this card; only the account mode has the extra actions.
 */
function StorageCard({
  isAccountMode,
  storageModeControls,
  usage,
  saveState,
  canMigrate,
  hasPortfolios,
  onReloadAccount,
  onMigrateLocal,
  onExportBackup,
}: StorageCardProps) {
  const storageNote = isAccountMode
    ? "Carteiras guardadas na tua conta."
    : "Modo local: carteiras guardadas neste navegador.";

  return (
    <section
      className="settings-card storage-card"
      aria-labelledby="storage-card-title"
    >
      <h2 id="storage-card-title">
        <Icon name="shield" /> Armazenamento
      </h2>
      <p>{storageNote}</p>
      {storageModeControls}
      <p className="storage-usage">
        <span>Utilização</span>
        <span className="storage-usage-count">{usageLabel(usage)}</span>
      </p>
      <p className="storage-currency-note">
        Cada carteira tem a sua moeda, sem conversão automática.
      </p>
      <div className="account-actions storage-account-actions">
        {isAccountMode ? (
          <>
            <button
              className="button secondary"
              disabled={saveState === "saving"}
              onClick={() => void onReloadAccount()}
            >
              Recarregar dados da conta
            </button>
            <button
              className="button secondary"
              disabled={!canMigrate}
              onClick={() => void onMigrateLocal()}
            >
              Copiar carteiras locais para a conta
            </button>
          </>
        ) : null}
        <button
          className="button secondary settings-backup-action"
          disabled={!hasPortfolios}
          onClick={onExportBackup}
        >
          <Icon name="download" /> Exportar backup JSON
        </button>
      </div>
    </section>
  );
}

function AppearanceCard() {
  return (
    <section
      className="settings-card"
      aria-labelledby="appearance-card-title"
    >
      <h2 id="appearance-card-title">Aparência</h2>
      <div className="settings-row">
        <strong>Tema</strong>
        <ThemePicker />
      </div>
    </section>
  );
}

function PreferencesCard({ isAccountMode }: { isAccountMode: boolean }) {
  const storageNote = isAccountMode
    ? "Guardado na tua conta."
    : "Guardado neste dispositivo.";

  return (
    <section
      className="settings-card"
      aria-labelledby="preferences-card-title"
    >
      <h2 id="preferences-card-title">Preferências</h2>
      <p>Valores usados quando abres uma carteira. {storageNote}</p>
      <div className="settings-row">
        <strong>Período predefinido do gráfico</strong>
        <ChartPeriodSelector />
      </div>
      <div className="settings-row">
        <strong>Período predefinido das posições</strong>
        <PositionsPeriodSelector />
      </div>
    </section>
  );
}

export function AccountSettings({
  children,
  accountControls,
  storageModeControls,
  accountFeedback,
  isAccountMode,
  message,
  saveState,
  canMigrate,
  hasPortfolios,
  usage,
  storageBroken,
  onDismissMessage,
  onReloadAccount,
  onMigrateLocal,
  onExportBackup,
}: AccountSettingsProps) {
  const saveStatusLabel = saveStatusLabels[saveState];

  return (
    <>
      {children}
      {message ? (
        <div
          className="notice"
          role={saveState === "error" ? "alert" : "status"}
        >
          <span>{message}</span>
          <button
            aria-label="Fechar aviso"
            onClick={onDismissMessage}
          >
            <Icon name="close" />
          </button>
        </div>
      ) : null}
      {isAccountMode ? (
        <p
          className="account-save-status"
          role="status"
        >
          {saveStatusLabel}
        </p>
      ) : null}
      {accountControls ? null : accountFeedback}
      <div className="account-settings-grid">
        {accountControls}
        <StorageCard
          isAccountMode={isAccountMode}
          storageModeControls={storageModeControls}
          usage={usage}
          saveState={saveState}
          canMigrate={canMigrate}
          hasPortfolios={hasPortfolios}
          onReloadAccount={onReloadAccount}
          onMigrateLocal={onMigrateLocal}
          onExportBackup={onExportBackup}
        />
        <AppearanceCard />
        <PreferencesCard isAccountMode={isAccountMode} />
      </div>
      {storageBroken ? (
        <div
          className="notice"
          role="alert"
        >
          <span>
            Não foi possível ler o armazenamento local. Recupera os dados antes
            de alterar as carteiras.
          </span>
          <Link
            className="button secondary"
            href="/carteira"
          >
            Recuperar carteiras
          </Link>
        </div>
      ) : null}
    </>
  );
}
