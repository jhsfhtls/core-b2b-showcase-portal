"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  buildConsentPreferences,
  readStoredConsent,
  saveConsentPreferences,
} from "@/lib/security/consentMode";
import { ConsentPreferencesModal } from "./ConsentPreferencesModal";

export const OPEN_COOKIE_PREFS_EVENT = "core:open-cookie-preferences";

interface CookieBannerANPDProps {
  policyVersion: string;
}

export function CookieBannerANPD({ policyVersion }: CookieBannerANPDProps) {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();
    if (!stored || stored.policyVersion !== policyVersion) {
      setShowBanner(true);
    } else {
      setAnalytics(stored.analytics);
      setMarketing(stored.marketing);
    }

    const onOpenPreferences = () => setShowModal(true);
    window.addEventListener(OPEN_COOKIE_PREFS_EVENT, onOpenPreferences);
    return () => window.removeEventListener(OPEN_COOKIE_PREFS_EVENT, onOpenPreferences);
  }, [policyVersion]);

  function handleSave(nextAnalytics: boolean, nextMarketing: boolean): void {
    saveConsentPreferences(buildConsentPreferences(nextAnalytics, nextMarketing, policyVersion));
    setAnalytics(nextAnalytics);
    setMarketing(nextMarketing);
    setShowBanner(false);
    setShowModal(false);
  }

  return (
    <>
      {showBanner && (
        <aside
          role="region"
          aria-label="Aviso de cookies e privacidade"
          data-testid="anpd-cookie-banner"
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-5xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-2xl"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl text-sm text-text-secondary">
              <p className="font-semibold text-text-primary">Controle de Privacidade e Cookies (LGPD / ANPD)</p>
              <p className="mt-1">
                Utilizamos armazenamento estritamente necessário para o funcionamento do portal. Scripts analíticos e de marketing iniciam bloqueados (Consent Mode v2). Consulte nossa{" "}
                <Link href="/privacidade/" className="font-medium text-accent-violet underline hover:text-white">
                  Política de Privacidade
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="cookie-reject-btn"
                onClick={() => handleSave(false, false)}
                className="min-w-[200px] rounded-lg border-2 border-accent-violet bg-cta-purple px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-cta-purple-hover"
              >
                Rejeitar não essenciais
              </button>
              <button
                type="button"
                data-testid="cookie-accept-btn"
                onClick={() => handleSave(true, true)}
                className="min-w-[200px] rounded-lg border-2 border-accent-violet bg-cta-purple px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-cta-purple-hover"
              >
                Aceitar todos
              </button>
              <button
                type="button"
                data-testid="cookie-configure-btn"
                onClick={() => setShowModal(true)}
                className="rounded-lg border border-border-subtle bg-surface-elevated px-4 py-2.5 text-sm font-medium text-text-primary hover:bg-void"
              >
                Configurar preferências
              </button>
            </div>
          </div>
        </aside>
      )}

      <ConsentPreferencesModal
        isOpen={showModal}
        initialAnalytics={analytics}
        initialMarketing={marketing}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
      />
    </>
  );
}
