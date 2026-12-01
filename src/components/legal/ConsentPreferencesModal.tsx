"use client";

import { useEffect, useRef, useState } from "react";

interface ConsentPreferencesModalProps {
  isOpen: boolean;
  initialAnalytics: boolean;
  initialMarketing: boolean;
  onClose: () => void;
  onSave: (analytics: boolean, marketing: boolean) => void;
}

export function ConsentPreferencesModal({
  isOpen,
  initialAnalytics,
  initialMarketing,
  onClose,
  onSave,
}: ConsentPreferencesModalProps) {
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [marketing, setMarketing] = useState(initialMarketing);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setAnalytics(initialAnalytics);
    setMarketing(initialMarketing);
  }, [initialAnalytics, initialMarketing, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="cookie-modal-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="cookie-modal-title" className="text-lg font-bold text-text-primary">Preferências de Privacidade e Cookies</h2>
          <button ref={closeBtnRef} type="button" onClick={onClose} aria-label="Fechar preferências de cookies" className="rounded-lg border border-border-subtle bg-surface-elevated px-3 py-1.5 text-sm font-medium text-text-primary hover:bg-void">
            Fechar
          </button>
        </div>
        <p className="mt-3 text-sm text-text-secondary">
          Em conformidade com a LGPD e o Guia de Cookies da ANPD, tecnologias não essenciais permanecem desativadas até sua autorização expressa.
        </p>
        <div className="mt-5 space-y-3">
          <div className="rounded-xl border border-border-subtle bg-void p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-text-primary">Cookies Estritamente Necessários</span>
              <span className="rounded-full bg-accent-mint px-2.5 py-0.5 text-xs font-bold text-void">Sempre ativo</span>
            </div>
            <p className="mt-1 text-xs text-text-secondary">Armazena sua escolha de consentimento, integridade de sessão estática e segurança contra abuso.</p>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-subtle bg-void p-4">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 h-4 w-4 accent-cta-purple" />
            <span>
              <span className="block text-sm font-semibold text-text-primary">Analíticos e Desempenho</span>
              <span className="mt-0.5 block text-xs text-text-secondary">Medição agregada de navegação sem identificação direta (`analytics_storage`).</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border-subtle bg-void p-4">
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1 h-4 w-4 accent-cta-purple" />
            <span>
              <span className="block text-sm font-semibold text-text-primary">Marketing e Mensuração B2B</span>
              <span className="mt-0.5 block text-xs text-text-secondary">Atribuição de campanhas corporativas (`ad_storage`, `ad_user_data`, `ad_personalization`).</span>
            </span>
          </label>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => onSave(false, false)} className="rounded-lg border-2 border-accent-violet bg-cta-purple px-4 py-2 text-sm font-semibold text-white hover:bg-cta-purple-hover">
            Rejeitar não essenciais
          </button>
          <button type="button" onClick={() => onSave(analytics, marketing)} className="rounded-lg border-2 border-accent-violet bg-cta-purple px-4 py-2 text-sm font-semibold text-white hover:bg-cta-purple-hover">
            Salvar preferências
          </button>
        </div>
      </div>
    </div>
  );
}
