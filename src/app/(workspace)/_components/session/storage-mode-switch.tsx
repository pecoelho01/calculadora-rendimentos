import { Icon } from "@/components/icon";

type StorageModeSwitchProps = {
  accountMode: boolean;
  busy: boolean;
  onToggleMode: () => void;
};

/**
 * Signed-in storage choice: the account or this browser. The two modes keep
 * separate portfolios, so switching never copies data between them.
 */
export function StorageModeSwitch({
  accountMode,
  busy,
  onToggleMode,
}: StorageModeSwitchProps) {
  const notice = accountMode
    ? "Guardado na tua conta. Acedes às carteiras noutros dispositivos."
    : "Guardado neste navegador. As carteiras da conta continuam no servidor.";

  function chooseAccountMode() {
    if (!accountMode) onToggleMode();
  }

  function chooseLocalMode() {
    if (accountMode) onToggleMode();
  }

  return (
    <div className="storage-mode-switch no-print">
      <div
        className="segments storage-mode-segments account-actions"
        role="group"
        aria-label="Modo de armazenamento"
      >
        <button
          type="button"
          aria-pressed={accountMode}
          disabled={busy}
          onClick={chooseAccountMode}
        >
          Modo conta
        </button>
        <button
          type="button"
          aria-pressed={!accountMode}
          disabled={busy}
          onClick={chooseLocalMode}
        >
          Modo local
        </button>
      </div>
      <p className="storage-mode-notice">
        <Icon name="shield" />
        <span>{notice}</span>
      </p>
    </div>
  );
}
