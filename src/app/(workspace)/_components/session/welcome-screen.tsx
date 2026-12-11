import type { ReactNode, RefObject } from "react";
import { Icon } from "@/components/icon";
import { ThemePicker } from "@/components/theme/theme-picker";

type WelcomeScreenProps = {
  checking: boolean;
  inlineAuth: boolean;
  hasForm: boolean;
  busy: boolean;
  controls: ReactNode;
  authForm: ReactNode;
  welcomeHeading: RefObject<HTMLHeadingElement | null>;
  onCloseAuth: () => void;
};

const previewTickers = ["VWCE", "CSPX", "EIMI", "AAPL"];
const previewLine =
  "M0 100 20 96 40 99 60 88 80 92 100 74 120 80 140 65 160 72 180 58 200 62 220 48 240 55 260 38 280 43 300 30 320 37 340 21 360 26 380 12 400 16 420 5 440 9 460 0";

/**
 * Decorative preview of the dashboard: a trend line and sample tickers, with
 * no amounts, so nothing reads as a real portfolio value.
 */
function EntryPreview() {
  return (
    <div
      className="entry-preview"
      aria-hidden="true"
    >
      <span className="entry-preview-label">
        Carteiras · transações · rentabilidade
      </span>
      <svg
        className="entry-preview-chart"
        viewBox="0 0 460 112"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="entry-chart-fill"
            x1="0"
            y1="0"
            x2="0"
            y2="112"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopOpacity=".22" />
            <stop
              offset="1"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>
        <path
          className="entry-preview-grid"
          d="M0 25H460M0 62H460M0 99H460"
        />
        <path
          d={`${previewLine}V112H0Z`}
          fill="url(#entry-chart-fill)"
        />
        <path
          className="entry-preview-line"
          d={previewLine}
        />
      </svg>
      <ul className="entry-preview-tickers">
        {previewTickers.map((ticker) => (
          <li key={ticker}>{ticker}</li>
        ))}
      </ul>
    </div>
  );
}

function EntryHeader() {
  return (
    <header className="entry-header">
      <p className="entry-brand">
        <Icon name="trend" />
        <span>
          rendimentos<span className="brand-dot">.</span>
        </span>
      </p>
      <ThemePicker />
    </header>
  );
}

type EntryChoiceProps = {
  controls: ReactNode;
  welcomeHeading: RefObject<HTMLHeadingElement | null>;
};

function EntryChoice({ controls, welcomeHeading }: EntryChoiceProps) {
  return (
    <>
      <h1
        id="entry-choice-title"
        ref={welcomeHeading}
        tabIndex={-1}
      >
        Começa por aqui.
      </h1>
      <p className="entry-choice-intro">
        Escolhe como queres gerir os investimentos. Podes experimentar sem criar
        conta.
      </p>
      {controls}
      <p className="entry-note">
        <Icon name="info" /> Sem conta, os dados ficam apenas neste navegador.
        Podes exportar uma cópia quando quiseres.
      </p>
    </>
  );
}

export function WelcomeScreen({
  checking,
  inlineAuth,
  hasForm,
  busy,
  controls,
  authForm,
  welcomeHeading,
  onCloseAuth,
}: WelcomeScreenProps) {
  if (checking) {
    return (
      <main
        className="entry-page"
        aria-busy="true"
      >
        <div
          className="entry-loading"
          role="status"
        >
          <Icon name="shield" /> A verificar sessão…
        </div>
      </main>
    );
  }

  return (
    <main className={`entry-page ${inlineAuth ? "entry-auth-active" : ""}`}>
      <EntryHeader />
      <div className="entry-layout">
        <section
          className="entry-intro"
          aria-labelledby="entry-hero-title"
        >
          <h2
            id="entry-hero-title"
            aria-label={!hasForm ? "Bem-vindo ao Rendimentos" : undefined}
          >
            Os teus investimentos, com clareza
          </h2>
          <p>
            Acompanha carteiras, transações e rentabilidade num único lugar.
            Clareza em cada decisão.
          </p>
          <EntryPreview />
        </section>
        <section
          className={`entry-card ${inlineAuth ? "entry-auth-card" : ""}`}
          aria-labelledby={
            inlineAuth ? "auth-inline-title" : "entry-choice-title"
          }
          onKeyDown={(event) => {
            if (inlineAuth && event.key === "Escape") {
              event.preventDefault();
              onCloseAuth();
            }
          }}
        >
          {inlineAuth ? (
            <>
              <button
                type="button"
                className="icon-button auth-inline-back"
                aria-label="Fechar"
                disabled={busy}
                onClick={onCloseAuth}
              >
                <Icon name="arrow-left" />
              </button>
              {authForm}
            </>
          ) : (
            <EntryChoice
              controls={controls}
              welcomeHeading={welcomeHeading}
            />
          )}
        </section>
      </div>
    </main>
  );
}
