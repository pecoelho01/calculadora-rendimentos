import Link from "next/link";
import { Icon } from "@/components/icon";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <section
        className="not-found-card"
        aria-labelledby="not-found-title"
      >
        <p className="not-found-brand">
          <Icon name="trend" />
          <span>
            rendimentos<span className="brand-dot">.</span>
          </span>
        </p>
        {/* The status code is decorative: the heading names the page. */}
        <p
          className="not-found-code"
          aria-hidden="true"
        >
          404
        </p>
        <h1 id="not-found-title">Página não encontrada</h1>
        <p className="not-found-description">
          Este endereço não corresponde a uma página disponível.
        </p>
        <div className="not-found-actions">
          <Link
            className="button primary"
            href="/"
          >
            <Icon name="arrow-left" /> Voltar às carteiras
          </Link>
          <Link
            className="button secondary"
            href="/notas"
          >
            <Icon name="info" /> Notas explicativas
          </Link>
        </div>
      </section>
    </main>
  );
}
