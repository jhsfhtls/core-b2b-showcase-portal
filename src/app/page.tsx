import Link from "next/link";
import { ShieldCheck, Database, Cpu } from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-border-subtle bg-surface p-8 md:p-12">
        <p className="inline-flex items-center gap-2 rounded-full bg-accent-mint px-3 py-1 text-xs font-bold text-void">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Arquitetura Stateless &amp; Conformidade POP_T_178 (17/17)
        </p>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
          Engenharia de Dados, IA Agêntica e Software Offline-First com Custo Zero de Borda
        </h1>
        <p className="mt-4 max-w-3xl text-base text-text-secondary">
          Vitrine técnica e comercial componível dos módulos P01 a P10. Publicação estática via Cloudflare Pages com fontes auto-hospedadas, Google Consent Mode v2 bloqueado por padrão e acessibilidade WCAG 2.2 AA.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/privacidade/"
            className="rounded-lg bg-cta-purple px-5 py-3 text-sm font-semibold text-white hover:bg-cta-purple-hover"
          >
            Consultar Política de Privacidade
          </Link>
          <Link
            href="/termos/"
            className="rounded-lg border border-border-subtle bg-surface-elevated px-5 py-3 text-sm font-semibold text-text-primary hover:bg-void"
          >
            Ler Termos de Serviço
          </Link>
        </div>
      </section>

      <section aria-labelledby="pilares-heading" className="grid gap-6 md:grid-cols-3">
        <h2 id="pilares-heading" className="sr-only">
          Pilares da Fase 01
        </h2>
        <article className="rounded-2xl border border-border-subtle bg-surface p-6">
          <Database className="h-6 w-6 text-accent-mint" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-bold text-text-primary">Snapshots Parquet ZSTD</h3>
          <p className="mt-2 text-sm text-text-secondary">
            Dados sintéticos e públicos verificados por SHA-256 para execução analítica segura em Web Worker nas próximas fases.
          </p>
        </article>
        <article className="rounded-2xl border border-border-subtle bg-surface p-6">
          <ShieldCheck className="h-6 w-6 text-accent-mint" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-bold text-text-primary">Privacidade ANPD &amp; CDC</h3>
          <p className="mt-2 text-sm text-text-secondary">
            Banner simétrico de cookies, zero rastreadores ou Google Fonts antes do opt-in e transparência contratual completa.
          </p>
        </article>
        <article className="rounded-2xl border border-border-subtle bg-surface p-6">
          <Cpu className="h-6 w-6 text-accent-mint" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-bold text-text-primary">WCAG 2.2 AA &amp; LBI Art. 63</h3>
          <p className="mt-2 text-sm text-text-secondary">
            Navegação integral por teclado, skip link, contraste calibrado e respeito nativo a redução de movimento.
          </p>
        </article>
      </section>
    </div>
  );
}
