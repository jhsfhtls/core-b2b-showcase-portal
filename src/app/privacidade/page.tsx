import type { Metadata } from "next";
import { loadLegalConfig } from "@/lib/legal/loadLegalConfig";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD) — C.O.R.E. Showcase Portal",
};

export default function PrivacidadePage() {
  const legal = loadLegalConfig();

  return (
    <article className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-8">
      <header>
        <h1 className="text-2xl font-bold text-text-primary">Política de Privacidade e Proteção de Dados (LGPD)</h1>
        <p className="mt-2 text-sm text-text-secondary">
          Versão {legal.policy_version} | Vigência: {legal.effective_date}
        </p>
      </header>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">1. Controlador e Encarregado (DPO — Art. 41)</h2>
        <p>
          Controlador: <strong className="text-text-primary">{legal.legal_name}</strong> (CNPJ: {legal.cnpj}), sediado em {legal.physical_address}.
        </p>
        <p>
          Encarregado pelo Tratamento de Dados Pessoais (DPO): <strong className="text-text-primary">{legal.dpo_name}</strong> — canal direto:{" "}
          <span className="font-mono text-accent-mint">{legal.dpo_email}</span>.
        </p>
      </section>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">2. Dados Coletados, Finalidades e Minimização (Art. 6º, III)</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Formulários de contato consultivo (quando aplicável): apenas nome, e-mail corporativo e contexto resumido do projeto.</li>
          <li>Registros técnicos de acesso na borda (Marco Civil da Internet, Art. 15): mantidos pelo prazo legal de 6 meses para segurança.</li>
          <li>Este portal não utiliza fontes externas de terceiros nem dispara cookies analíticos ou de marketing antes do seu consentimento explícito.</li>
        </ul>
      </section>

      <section className="space-y-2 text-sm text-text-secondary">
        <h2 className="text-lg font-semibold text-text-primary">3. Bases Legais, Retenção e Direitos do Titular (Arts. 7º e 18)</h2>
        <p>
          O tratamento fundamenta-se na execução de procedimentos preliminares a contrato, cumprimento de obrigação legal e consentimento livre para preferências opcionais de cookies. Você pode solicitar confirmação, acesso, correção, eliminação, portabilidade ou revogação pelo e-mail{" "}
          <span className="font-mono text-accent-mint">{legal.dpo_email}</span>.
        </p>
      </section>
    </article>
  );
}
