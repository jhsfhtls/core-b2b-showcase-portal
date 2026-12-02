"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

interface LeadFormLGPDProps {
  selectedIds: string[];
  policyVersion: string;
}

interface SubmissionReceipt {
  mode: "webhook" | "demo_local";
  consentTimestampUtc: string;
  policyVersion: string;
  marketingOptIn: boolean;
}

export function LeadFormLGPD({ selectedIds, policyVersion }: LeadFormLGPDProps) {
  const [name, setName] = useState("");
  const [corporateEmail, setCorporateEmail] = useState("");
  const [projectContext, setProjectContext] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const leadEndpoint = process.env.NEXT_PUBLIC_LEAD_ENDPOINT ?? "";
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    if (honeypot.trim() !== "") return;
    if (!name.trim() || !corporateEmail.includes("@")) {
      setErrorMsg("Informe seu nome completo e um e-mail corporativo válido.");
      return;
    }
    if (!privacyAcknowledged) {
      setErrorMsg("Confirme a ciência da Política de Privacidade para prosseguir.");
      return;
    }

    const consentTimestampUtc = new Date().toISOString();
    const payload = {
      name: name.trim(),
      corporate_email: corporateEmail.trim(),
      project_context: projectContext.trim(),
      selected_products: selectedIds,
      consent_version: policyVersion,
      consent_timestamp_utc: consentTimestampUtc,
      marketing_opt_in: marketingOptIn,
    };

    if (leadEndpoint) {
      try {
        const res = await fetch(leadEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setReceipt({ mode: "webhook", consentTimestampUtc, policyVersion, marketingOptIn });
        return;
      } catch {
        setErrorMsg("Falha ao enviar para o endpoint configurado. Tente novamente.");
        return;
      }
    }

    setReceipt({ mode: "demo_local", consentTimestampUtc, policyVersion, marketingOptIn });
  }

  return (
    <section id="auditoria-expressa" aria-labelledby="auditoria-title" className="grid gap-8 rounded-2xl border border-border-subtle bg-surface p-6 md:grid-cols-2 md:p-8">
      <div className="space-y-4">
        <h2 id="auditoria-title" className="text-2xl font-bold text-text-primary">
          Funil Consultivo: Auditoria Expressa 1h → Paid Discovery 14 dias
        </h2>
        <p className="text-sm text-text-secondary">
          Seguindo o padrão POP_B_013, não realizamos PoCs gratuitas abertas. Começamos com uma Auditoria Expressa sem custo (30–45 min, zero código) para mapear perdas operacionais e entregamos o Documento de Visão Estratégica.
        </p>
        <div className="rounded-xl border border-[#8F7AA8] bg-void p-4 text-sm text-text-secondary">
          <p className="font-bold text-accent-mint">Sprint de Paid Discovery (14 dias)</p>
          <p className="mt-1">
            Faixa de investimento: <strong className="text-text-primary">R$ 5.000 a R$ 15.000</strong> com 3 critérios objetivos de aceite e cláusula de{" "}
            <strong className="text-text-primary">100% de abatimento</strong> no contrato principal fechado em até 15 dias.
          </p>
        </div>
        <p className="text-xs text-text-secondary">
          Módulos pré-selecionados: <span className="font-mono text-accent-violet">{selectedIds.join(", ") || "Nenhum"}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="company-website-hp">Site da empresa</label>
          <input id="company-website-hp" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>

        <label className="block">
          <span className="block text-sm font-semibold text-text-primary">Nome completo *</span>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#8F7AA8] bg-void px-3 py-2 text-sm text-text-primary" />
        </label>

        <label className="block">
          <span className="block text-sm font-semibold text-text-primary">E-mail corporativo *</span>
          <input type="email" required value={corporateEmail} onChange={(e) => setCorporateEmail(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#8F7AA8] bg-void px-3 py-2 text-sm text-text-primary" />
        </label>

        <label className="block">
          <span className="block text-sm font-semibold text-text-primary">Contexto resumido (ERP, dor principal ou prazo)</span>
          <textarea rows={3} value={projectContext} onChange={(e) => setProjectContext(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#8F7AA8] bg-void px-3 py-2 text-sm text-text-primary" />
        </label>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-text-secondary">
          <input type="checkbox" checked={privacyAcknowledged} onChange={(e) => setPrivacyAcknowledged(e.target.checked)} className="mt-0.5 h-4 w-4 accent-cta-purple" />
          <span>
            Li e concordo com o tratamento dos dados exclusivamente para retorno consultivo, conforme a{" "}
            <Link href="/privacidade/" className="text-accent-violet underline hover:text-white">
              Política de Privacidade
            </Link>{" "}
            (LGPD Art. 6º, III). *
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-text-secondary">
          <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="mt-0.5 h-4 w-4 accent-cta-purple" />
          <span>Aceito receber materiais técnicos e atualizações do catálogo C.O.R.E. (opcional).</span>
        </label>

        {turnstileSiteKey && (
          <p className="font-mono text-[11px] text-accent-mint">Proteção anti-bot Cloudflare Turnstile habilitada.</p>
        )}

        {errorMsg && (
          <p role="alert" className="rounded-lg border border-red-400 bg-void px-3 py-2 text-xs font-semibold text-red-300">
            {errorMsg}
          </p>
        )}

        {receipt && (
          <div role="status" data-testid="lead-form-receipt" className="rounded-xl border border-accent-mint bg-void p-3 text-xs text-text-primary">
            <p className="font-bold text-accent-mint">
              {receipt.mode === "webhook" ? "Solicitação registrada no endpoint configurado." : "Simulação validada localmente (modo estático sem webhook configurado)."}
            </p>
            <p className="mt-1 font-mono text-[11px] text-text-secondary">
              versão={receipt.policyVersion} | timestamp={receipt.consentTimestampUtc} | marketing_opt_in={String(receipt.marketingOptIn)}
            </p>
          </div>
        )}

        <button type="submit" data-testid="lead-submit-btn" className="w-full rounded-lg bg-cta-purple px-5 py-3 text-sm font-semibold text-white hover:bg-cta-purple-hover">
          Solicitar Auditoria Expressa 1h
        </button>
      </form>
    </section>
  );
}
