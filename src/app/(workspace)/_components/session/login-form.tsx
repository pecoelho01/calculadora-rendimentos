import type { FormEvent, KeyboardEvent, RefObject } from "react";
import { LoginCaptcha } from "./login-captcha";
import { Icon } from "@/components/icon";
import type { AuthFormKind, AuthViewState } from "./session-types";

export const loginFormTitles: Record<AuthFormKind, string> = {
  login: "Iniciar sessão",
  register: "Criar conta",
  recover: "Recuperar acesso",
  password: "Definir nova palavra-passe",
};

// The inline entry card shows a friendlier title; the heading's accessible
// name stays the form title, which also names the dialog version.
const formContent: Record<
  AuthFormKind,
  { inlineTitle: string; note: string; submit: string }
> = {
  login: {
    inlineTitle: "Bem-vindo de volta",
    note: "Entra na tua conta para aceder às carteiras guardadas.",
    submit: "Iniciar sessão",
  },
  register: {
    inlineTitle: "Cria a tua conta",
    note: "Cria uma conta para guardares as tuas carteiras e acederes aos dados noutros dispositivos.",
    submit: "Criar conta",
  },
  recover: {
    inlineTitle: "Recuperar acesso",
    note: "Introduz o email associado à tua conta. Se existir, enviamos uma ligação para definires uma nova palavra-passe.",
    submit: "Enviar ligação",
  },
  password: {
    inlineTitle: "Definir nova palavra-passe",
    note: "Escolhe uma nova palavra-passe com pelo menos 8 caracteres.",
    submit: "Guardar palavra-passe",
  },
};

const authTabs: { kind: "login" | "register"; label: string }[] = [
  { kind: "login", label: "Iniciar sessão" },
  { kind: "register", label: "Criar conta" },
];

const AUTH_PANEL_ID = "auth-form-panel";

type AuthFormProps = {
  view: AuthViewState & { form: AuthFormKind };
  inlineAuth: boolean;
  entered: boolean;
  busy: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  showPassword: boolean;
  captcha: { siteKey: string; token: string; attempt: number };
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  onTogglePassword: () => void;
  onResendReauthentication: () => Promise<void>;
  onOpenForm: (kind: AuthFormKind) => void;
  onContinueLocal: () => void;
  onCaptchaToken: (token: string) => void;
};

type InlineHeadingProps = {
  form: AuthFormKind;
  headingRef: RefObject<HTMLHeadingElement | null>;
};

function InlineHeading({ form, headingRef }: InlineHeadingProps) {
  const title = loginFormTitles[form];
  const inlineTitle = formContent[form].inlineTitle;
  const hasFriendlierTitle = inlineTitle !== title;

  return (
    <h1
      id="auth-inline-title"
      ref={headingRef}
      tabIndex={-1}
    >
      {hasFriendlierTitle ? (
        <>
          <span aria-hidden="true">{inlineTitle}</span>
          <span className="visually-hidden">{title}</span>
        </>
      ) : (
        title
      )}
    </h1>
  );
}

type AuthModeTabsProps = {
  form: AuthFormKind;
  busy: boolean;
  onOpenForm: (kind: AuthFormKind) => void;
};

/** Switches between signing in and registering, with arrow-key navigation. */
function AuthModeTabs({ form, busy, onOpenForm }: AuthModeTabsProps) {
  // The tabs stay enabled during a request so that keyboard focus is kept;
  // switching form is simply ignored until the request ends.
  function selectTab(kind: AuthFormKind) {
    if (busy || kind === form) return;

    onOpenForm(kind);
  }

  function targetTabIndex(key: string, currentIndex: number) {
    const lastIndex = authTabs.length - 1;
    if (key === "ArrowRight")
      return currentIndex === lastIndex ? 0 : currentIndex + 1;
    if (key === "ArrowLeft")
      return currentIndex === 0 ? lastIndex : currentIndex - 1;
    if (key === "Home") return 0;
    if (key === "End") return lastIndex;

    return null;
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) {
    const nextIndex = targetTabIndex(event.key, currentIndex);
    if (nextIndex === null) return;

    event.preventDefault();
    selectTab(authTabs[nextIndex].kind);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [nextIndex]?.focus();
  }

  return (
    <div
      className="segments auth-tabs"
      role="tablist"
      aria-label="Acesso à conta"
    >
      {authTabs.map((tab, index) => {
        const selected = tab.kind === form;
        return (
          <button
            key={tab.kind}
            id={`auth-tab-${tab.kind}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={AUTH_PANEL_ID}
            tabIndex={selected ? 0 : -1}
            aria-disabled={busy || undefined}
            onClick={() => selectTab(tab.kind)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

function EmailField({ busy }: { busy: boolean }) {
  return (
    <label>
      Email
      <span className="auth-input-wrap">
        <Icon name="mail" />
        <input
          name="email"
          type="email"
          placeholder="nome@exemplo.pt"
          required
          autoComplete="email"
          maxLength={254}
          disabled={busy}
        />
      </span>
    </label>
  );
}

type PasswordFieldProps = {
  form: AuthFormKind;
  busy: boolean;
  showPassword: boolean;
  onTogglePassword: () => void;
};

function PasswordField({
  form,
  busy,
  showPassword,
  onTogglePassword,
}: PasswordFieldProps) {
  const placeholder =
    form === "register" ? "Mínimo de 8 caracteres" : "Palavra-passe";

  return (
    <div className="auth-password-field">
      <label htmlFor="auth-password-input">
        {form === "password" ? "Nova palavra-passe" : "Palavra-passe"}
      </label>
      <span className="auth-input-wrap">
        <Icon name="lock" />
        <input
          id="auth-password-input"
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          required
          minLength={form === "login" ? 1 : 8}
          maxLength={128}
          autoComplete={form === "login" ? "current-password" : "new-password"}
          disabled={busy}
        />
        <button
          type="button"
          className="auth-password-toggle"
          aria-label={
            showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"
          }
          aria-pressed={showPassword}
          onClick={onTogglePassword}
          disabled={busy}
        >
          <Icon name="eye" />
        </button>
      </span>
    </div>
  );
}

type ReauthenticationFieldsProps = {
  busy: boolean;
  onResendReauthentication: () => Promise<void>;
};

function ReauthenticationFields({
  busy,
  onResendReauthentication,
}: ReauthenticationFieldsProps) {
  return (
    <>
      <label>
        Código de confirmação
        <input
          name="nonce"
          type="text"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          minLength={1}
          maxLength={128}
          disabled={busy}
        />
      </label>
      <button
        type="button"
        className="text-button"
        disabled={busy}
        onClick={() => void onResendReauthentication()}
      >
        Enviar novo código
      </button>
    </>
  );
}

type ContinueLocalProps = {
  busy: boolean;
  onContinueLocal: () => void;
};

/** Entry page only: the local mode stays one step away from the form. */
function ContinueLocal({ busy, onContinueLocal }: ContinueLocalProps) {
  return (
    <>
      <div
        className="entry-divider"
        aria-hidden="true"
      >
        ou
      </div>
      <button
        className="button secondary auth-local"
        type="button"
        disabled={busy}
        onClick={onContinueLocal}
      >
        <Icon name="shield" /> Continuar sem sessão
      </button>
      <p className="entry-note">
        <Icon name="info" /> As carteiras locais ficam só neste navegador.
      </p>
    </>
  );
}

export function LoginForm({
  view,
  inlineAuth,
  entered,
  busy,
  headingRef,
  showPassword,
  captcha,
  onSubmit,
  onTogglePassword,
  onResendReauthentication,
  onOpenForm,
  onContinueLocal,
  onCaptchaToken,
}: AuthFormProps) {
  const { form, error, message, needsReauthentication } = view;
  const content = formContent[form];
  const submitLabel = busy ? "A aguardar…" : content.submit;
  const showsTabs = form === "login" || form === "register";
  const waitsForCaptcha =
    !!captcha.siteKey && form !== "password" && !captcha.token;
  const securityNote =
    form === "recover"
      ? "Por segurança, não confirmamos se um email tem uma conta associada."
      : "A conta e este navegador guardam carteiras separadas. Não copiamos os teus dados automaticamente.";

  return (
    <form
      onSubmit={onSubmit}
      className={`account-form ${inlineAuth ? "auth-inline-form" : ""}`}
      aria-busy={busy}
    >
      {inlineAuth ? (
        <InlineHeading
          form={form}
          headingRef={headingRef}
        />
      ) : null}
      <p className="form-note">{content.note}</p>
      {showsTabs ? (
        <AuthModeTabs
          form={form}
          busy={busy}
          onOpenForm={onOpenForm}
        />
      ) : null}
      <div
        className="auth-form-fields"
        id={AUTH_PANEL_ID}
        role={showsTabs ? "tabpanel" : undefined}
        aria-labelledby={showsTabs ? `auth-tab-${form}` : undefined}
      >
        {form !== "password" && <EmailField busy={busy} />}
        {form !== "recover" && (
          <PasswordField
            form={form}
            busy={busy}
            showPassword={showPassword}
            onTogglePassword={onTogglePassword}
          />
        )}
        {form === "password" && needsReauthentication && (
          <ReauthenticationFields
            busy={busy}
            onResendReauthentication={onResendReauthentication}
          />
        )}
        {form === "login" && (
          <button
            type="button"
            className="text-button auth-forgot"
            disabled={busy}
            onClick={() => onOpenForm("recover")}
          >
            Esqueci a palavra-passe
          </button>
        )}
        {form === "register" && (
          <p className="auth-register-note">
            <Icon name="shield" /> Os investimentos ficam guardados na tua
            conta.
          </p>
        )}
        {form !== "password" && captcha.siteKey && (
          <LoginCaptcha
            key={`${form}:${captcha.attempt}`}
            siteKey={captcha.siteKey}
            onToken={onCaptchaToken}
          />
        )}
        {error && (
          <p
            className="form-error"
            role="alert"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            className="account-feedback"
            role="status"
          >
            {message}
          </p>
        )}
        <div className="account-form-actions">
          <button
            className="button primary"
            disabled={busy || waitsForCaptcha}
            type="submit"
          >
            {submitLabel}
          </button>
        </div>
        {showsTabs && !entered ? (
          <ContinueLocal
            busy={busy}
            onContinueLocal={onContinueLocal}
          />
        ) : null}
        {form !== "login" ? (
          <p className="auth-security-note">
            <Icon name="shield" />
            {securityNote}
          </p>
        ) : null}
        {form === "recover" && (
          <button
            type="button"
            className="text-button auth-recover-back"
            disabled={busy}
            onClick={() => onOpenForm("login")}
          >
            <span aria-hidden="true">←</span> Voltar ao início de sessão
          </button>
        )}
      </div>
    </form>
  );
}
