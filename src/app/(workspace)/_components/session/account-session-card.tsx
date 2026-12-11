import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { emailInitials } from "./session-format";

type AccountSessionCardProps = {
  email?: string;
  busy: boolean;
  onLogout: () => Promise<void>;
  feedback: ReactNode;
};

/** Signed-in account: the account only stores an email, so no name is shown. */
export function AccountSessionCard({
  email,
  busy,
  onLogout,
  feedback,
}: AccountSessionCardProps) {
  return (
    <section
      className="account-controls settings-card no-print"
      aria-labelledby="account-card-title"
    >
      <h2 id="account-card-title">Conta</h2>
      <p>Sessão iniciada neste dispositivo.</p>
      <div className="account-session">
        <span
          className="account-avatar"
          aria-hidden="true"
        >
          {emailInitials(email)}
        </span>
        <p className="account-email">{email ?? ""}</p>
        <div className="account-actions">
          <button
            className="button secondary"
            disabled={busy}
            onClick={() => void onLogout()}
          >
            <Icon name="logout" /> Sair da conta
          </button>
        </div>
      </div>
      {feedback}
    </section>
  );
}
