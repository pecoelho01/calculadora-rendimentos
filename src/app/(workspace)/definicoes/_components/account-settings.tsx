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

function LocalModeCard() {
  return (
    <section
      className="settings-card"
      aria-labelledby="local-mode-title"
    >
      <h2 id="local-mode-title">Modo local</h2>
      <p>
        As carteiras ficam apenas neste navegador. Inicia sessão pelo menu para
        aceder às carteiras da tua conta.
      </p>
    </section>
  );
}

type StorageCardProps = {
  isAccountMode: boolean;
  storageModeControls?: ReactNode;
  usage: StorageUsage | null;
  saveState: AccountSettingsProps["saveState"];
  canMigrate: boolean;
  onReloadAccount: () => Promise<void>;
  onMigrateLocal: () => Promise<void>;
};

function StorageCard({
  isAccountMode,
  storageModeControls,
  usage,
  saveState,
  canMigrate,
  onReloadAccount,
  onMigrateLocal,
}: StorageCardProps) {
  return (
    <section
      className="settings-card storage-card"
      aria-labelledby="storage-card-title"
    >
      <h2 id="storage-card-title">Armazenamento das carteiras</h2>
      <p>
        {isAccountMode
          ? "Carteiras guardadas na tua conta."
          : "Carteiras guardadas neste navegador."}{" "}
        Os modos local e conta são independentes.
      </p>
      {storageModeControls}
      <p className="storage-usage">
        <span>Utilização</span>
        <span className="storage-usage-count">{usageLabel(usage)}</span>
      </p>
      {isAccountMode ? (
        <div className="account-actions storage-account-actions">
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
        </div>
      ) : null}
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
      <p>Personaliza a aparência do teu espaço.</p>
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

type DataControlCardProps = {
  hasPortfolios: boolean;
  onExportBackup: () => void;
};

function DataControlCard({
  hasPortfolios,
  onExportBackup,
}: DataControlCardProps) {
  return (
    <section
      className="settings-card"
      aria-labelledby="data-control-title"
    >
      <h2 id="data-control-title">As tuas carteiras, sob o teu controlo.</h2>
      <p>
        Acede aos investimentos através da tua conta ou mantém os dados neste
        navegador, em modo local. Cada carteira mantém a sua moeda, sem
        conversão automática.
      </p>
      <p>
        Exporta uma cópia JSON das carteiras do modo ativo para poderes
        recuperar os teus dados.
      </p>
      <button
        className="button secondary settings-backup-action"
        disabled={!hasPortfolios}
        onClick={onExportBackup}
      >
        <Icon name="download" /> Exportar backup JSON
      </button>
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
      <div className="account-settings-grid">
        <div className="settings-column">
          {accountControls ?? <LocalModeCard />}
          {accountControls ? null : accountFeedback}
          <StorageCard
            isAccountMode={isAccountMode}
            storageModeControls={storageModeControls}
            usage={usage}
            saveState={saveState}
            canMigrate={canMigrate}
            onReloadAccount={onReloadAccount}
            onMigrateLocal={onMigrateLocal}
          />
        </div>
        <div className="settings-column">
          <AppearanceCard />
          <PreferencesCard isAccountMode={isAccountMode} />
          <DataControlCard
            hasPortfolios={hasPortfolios}
            onExportBackup={onExportBackup}
          />
        </div>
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
