import { Icon } from "@/components/icon";
import { emailInitials } from "./session-format";
import type { AuthFormKind } from "./session-types";

export type SidebarAccountMenuProps = {
  hasSession: boolean;
  email?: string;
  configured: boolean;
  busy: boolean;
  onLogout: () => Promise<void>;
  onOpenForm: (kind: AuthFormKind) => void;
};

export function SidebarAccountMenu({
  hasSession,
  email,
  configured,
  busy,
  onLogout,
  onOpenForm,
}: SidebarAccountMenuProps) {
  if (hasSession)
    return (
      <SidebarIdentity
        email={email}
        busy={busy}
        onLogout={onLogout}
      />
    );

  return (
    <section
      className="sidebar-account"
      aria-label="Acesso à conta"
    >
      {configured ? (
        <>
          <button
            className="button primary"
            disabled={busy}
            onClick={() => onOpenForm("login")}
          >
            Iniciar sessão
          </button>
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => onOpenForm("register")}
          >
            Criar conta
          </button>
        </>
      ) : (
        <p className="subtle">
          As contas estão indisponíveis. Podes continuar no modo local.
        </p>
      )}
    </section>
  );
}

type SidebarIdentityProps = {
  email?: string;
  busy: boolean;
  onLogout: () => Promise<void>;
};

/** Signed-in account: the account only stores an email, so no name is shown. */
function SidebarIdentity({ email, busy, onLogout }: SidebarIdentityProps) {
  const displayedEmail = email ?? "Conta";

  return (
    <div className="sidebar-identity">
      <span
        className="account-avatar"
        aria-hidden="true"
      >
        {emailInitials(email)}
      </span>
      <span className="sidebar-identity-text">
        <strong title={displayedEmail}>{displayedEmail}</strong>
        <small>Sessão iniciada</small>
      </span>
      <button
        className="icon-button sidebar-logout"
        aria-label="Sair da conta"
        title="Sair da conta"
        disabled={busy}
        onClick={() => void onLogout()}
      >
        <Icon name="logout" />
      </button>
    </div>
  );
}
