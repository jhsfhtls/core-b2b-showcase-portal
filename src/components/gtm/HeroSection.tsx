import { ArrowRight, Layers, ShieldCheck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="rounded-2xl border border-border-subtle bg-surface p-8 md:p-12">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-accent-mint px-3 py-1 text-xs font-bold text-void">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Cloudflare Pages Static Edge ($0/mês) • POP_T_178 (17/17)
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#8F7AA8] bg-void px-3 py-1 font-mono text-xs text-accent-violet">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          10 Módulos Componíveis • 9 Fases Flywheel
        </span>
      </div>

      <h1 className="mt-5 text-3xl font-bold tracking-tight text-text-primary md:text-4xl">
        Engenharia de Dados, IA Agêntica e Software Offline-First em Arquitetura Componível
      </h1>
      <p className="mt-4 max-w-3xl text-base text-text-secondary">
        Substitua projetos monolíticos de homem-hora por entregas modulares auditadas por POPs: combine os blocos P01 a P10, estime o custo mensal de inação sem premissas infladas e avance da Auditoria Expressa de 1h para um Paid Discovery de 14 dias.
      </p>

      <div className="mt-8 flex flex-wrap gap-4">
        <a
          href="#configurador"
          className="inline-flex items-center gap-2 rounded-lg bg-cta-purple px-5 py-3 text-sm font-semibold text-white hover:bg-cta-purple-hover"
        >
          Monte sua Solução (P01..P10)
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <a
          href="#auditoria-expressa"
          className="inline-flex items-center gap-2 rounded-lg border border-[#8F7AA8] bg-surface-elevated px-5 py-3 text-sm font-semibold text-text-primary hover:bg-void"
        >
          Solicitar Auditoria Expressa 1h
        </a>
      </div>
    </section>
  );
}
