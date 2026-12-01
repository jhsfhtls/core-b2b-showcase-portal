"use client";

import Link from "next/link";
import type { LegalConfig } from "@/lib/legal/loadLegalConfig";
import { OPEN_COOKIE_PREFS_EVENT } from "./CookieBannerANPD";

interface CorporateFooterProps {
  legal: LegalConfig;
}

export function CorporateFooter({ legal }: CorporateFooterProps) {
  function openCookiePreferences(): void {
    window.dispatchEvent(new Event(OPEN_COOKIE_PREFS_EVENT));
  }

  return (
    <footer className="mt-16 border-t border-border-subtle bg-surface py-10 text-sm text-text-secondary">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 md:grid-cols-3">
        <div>
          <h2 className="text-base font-bold text-text-primary">{legal.trade_name}</h2>
          <p className="mt-2">{legal.legal_name}</p>
          <p className="mt-1 font-mono text-xs text-accent-mint">CNPJ: {legal.cnpj}</p>
          <p className="mt-2 text-xs">{legal.physical_address}</p>
        </div>

        <div>
          <h2 className="text-base font-bold text-text-primary">Atendimento &amp; Encarregado (LGPD Art. 41)</h2>
          <p className="mt-2">
            <strong className="text-text-primary">SAC:</strong> {legal.sac_email}
          </p>
          <p className="mt-1">
            <strong className="text-text-primary">DPO / Encarregado:</strong> {legal.dpo_name}
          </p>
          <p className="mt-1">
            <strong className="text-text-primary">Canal DSR:</strong> {legal.dpo_email}
          </p>
        </div>

        <div>
          <h2 className="text-base font-bold text-text-primary">Documentos Legais &amp; Privacidade</h2>
          <ul className="mt-2 space-y-2">
            <li>
              <Link href="/privacidade/" className="text-accent-violet underline hover:text-white">
                Política de Privacidade (LGPD)
              </Link>
            </li>
            <li>
              <Link href="/termos/" className="text-accent-violet underline hover:text-white">
                Termos de Uso e Serviço
              </Link>
            </li>
            <li>
              <Link href="/reembolso/" className="text-accent-violet underline hover:text-white">
                Política de Reembolso (CDC Art. 49)
              </Link>
            </li>
            <li>
              <button
                type="button"
                data-testid="footer-cookie-prefs-btn"
                onClick={openCookiePreferences}
                className="text-accent-violet underline hover:text-white"
              >
                Preferências de Cookies
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-6xl border-t border-border-subtle px-6 pt-6 text-xs text-text-secondary">
        <p>
          Versão da política: {legal.policy_version} | Vigência: {legal.effective_date} | Foro: {legal.jurisdiction} | Hospedagem Estática Edge ($0/mês — Cloudflare Pages).
        </p>
      </div>
    </footer>
  );
}
