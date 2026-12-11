import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { AuthFormKind } from "./session-types";

type EntryAccessOptionsProps = {
  configured: boolean;
  /** A session can outlive a failed logout; its actions stay on the entry page. */
  session: SignedInSession | null;
  busy: boolean;
  onOpenForm: (kind: AuthFormKind) => void;
  onContinueLocal: () => void;
  feedback: ReactNode;
};

export type SignedInSession = {
  email?: string;
  accountMode: boolean;
  onToggleMode: () => void;
  onLogout: () => Promise<void>;
};

type SessionActionsProps = SignedInSession & { busy: boolean };

function SessionActions({
  email,
  accountMode,
  busy,
  onToggleMode,
  onLogout,
}: SessionActionsProps) {
  const modeLabel = accountMode
    ? "Usar modo local"
    : "Abrir carteiras da conta";

  return (
    <>
      <p className="entry-status account-email">{email ?? ""}</p>
      <div className="account-actions">
        <button
          className="button primary"
          disabled={busy}
          onClick={onToggleMode}
        >
          {modeLabel}
        </button>
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => void onLogout()}
        >
          Sair da conta
        </button>
      </div>
    </>
  );
}

type SignInOptionsProps = {
  busy: boolean;
  onOpenForm: (kind: AuthFormKind) => void;
};

function SignInOptions({ busy, onOpenForm }: SignInOptionsProps) {
  return (
    <>
      <EntryOption
        label="Iniciar sessão"
        description="Acede às tuas carteiras em qualquer dispositivo."
        icon="shield"
        busy={busy}
        onClick={() => onOpenForm("login")}
      />
      <EntryOption
        label="Criar conta"
        description="Guarda os investimentos na tua conta."
        icon="plus"
        busy={busy}
        onClick={() => onOpenForm("register")}
      />
    </>
  );
}

type EntryOptionProps = {
  label: string;
  description: string;
  icon: "shield" | "plus";
  busy: boolean;
  onClick: () => void;
};

function EntryOption({
  label,
  description,
  icon,
  busy,
  onClick,
}: EntryOptionProps) {
  return (
    <button
      className="button entry-option"
      aria-label={label}
      disabled={busy}
      onClick={onClick}
    >
      <span className="entry-option-icon">
        <Icon name={icon} />
      </span>
      <span>
        {label}
        <small>{description}</small>
      </span>
      <span
        className="entry-option-arrow"
        aria-hidden="true"
      >
        →
      </span>
    </button>
  );
}

/**
 * First choice on the entry page. Signing in and registering are offered
 * only when an account backend is configured; the local mode is always there.
 * The welcome screen shows its own loading state while the session is checked.
 */
export function EntryAccessOptions({
  configured,
  session,
  busy,
  onOpenForm,
  onContinueLocal,
  feedback,
}: EntryAccessOptionsProps) {
  return (
    <div className="entry-access">
      {configured ? (
        <>
          {session ? (
            <SessionActions
              {...session}
              busy={busy}
            />
          ) : (
            <SignInOptions
              busy={busy}
              onOpenForm={onOpenForm}
            />
          )}
          <div
            className="entry-divider"
            aria-hidden="true"
          >
            ou
          </div>
        </>
      ) : (
        <p className="entry-status">
          As contas estão indisponíveis. Podes continuar no modo local.
        </p>
      )}
      <button
        className="button secondary entry-local"
        disabled={busy}
        onClick={onContinueLocal}
      >
        <Icon name="shield" /> Continuar sem sessão
      </button>
      {feedback}
    </div>
  );
}
