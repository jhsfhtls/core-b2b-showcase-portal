"use client";

import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { LiveLocalFastApiProvider, canActivateLiveLocal } from "@/lib/providers/liveLocalFastApiProvider";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";
import { StaticDuckDbWasmProvider } from "@/lib/providers/staticDuckDbProvider";
import { Tab1PublicData } from "./Tab1PublicData";
import { Tab2FinOps } from "./Tab2FinOps";
import { Tab3DbtGovernance } from "./Tab3DbtGovernance";
import { Tab4OpsSla } from "./Tab4OpsSla";
import { Tab5SemanticNL2SQL } from "./Tab5SemanticNL2SQL";
import { TruthfulnessBadge } from "./TruthfulnessBadge";

type ActiveTab = "public_data" | "finops" | "dbt_dataops" | "ops_sla" | "semantic_bi";

const TABS: Array<{ id: ActiveTab; label: string }> = [
  { id: "public_data", label: "1. Fontes Públicas (114)" },
  { id: "finops", label: "2. FinOps DECIMAL(18,4)" },
  { id: "dbt_dataops", label: "3. Auditor SQL AST & ODCS" },
  { id: "ops_sla", label: "4. Torre SRE & Burn-Rate" },
  { id: "semantic_bi", label: "5. NL2SQL, DAX & PWA Offline" },
];

export function SandboxShell() {
  const [activated, setActivated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("public_data");
  const [preferLiveLocal, setPreferLiveLocal] = useState(false);
  const [liveEligible, setLiveEligible] = useState(false);
  const [badgeMode, setBadgeMode] = useState<"static" | "live_local">("static");
  const [fallbackReason, setFallbackReason] = useState<string | undefined>(undefined);

  useEffect(() => {
    setLiveEligible(canActivateLiveLocal());
  }, []);

  const staticProvider = useMemo(() => new StaticDuckDbWasmProvider(), []);
  const provider: PortalDataProvider = useMemo(
    () => (preferLiveLocal && liveEligible ? new LiveLocalFastApiProvider(staticProvider) : staticProvider),
    [preferLiveLocal, liveEligible, staticProvider]
  );

  const handleModeUpdate = useCallback((mode: "static" | "live_local", reason?: string) => {
    setBadgeMode(mode);
    setFallbackReason(reason);
  }, []);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, idx: number): void {
    let nextIdx = idx;
    if (event.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (event.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = TABS.length - 1;
    else return;

    event.preventDefault();
    const target = TABS[nextIdx];
    if (!target) return;
    setActivated(true);
    setActiveTab(target.id);
    document.getElementById(`sandbox-tab-${target.id}`)?.focus();
  }

  return (
    <section id="sandbox" aria-labelledby="sandbox-title" className="space-y-6 rounded-2xl border border-border-subtle bg-surface p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="sandbox-title" className="text-2xl font-bold text-text-primary">
            Live Demo Sandbox Analítico (DuckDB-Wasm Worker Isolado)
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Consultas SQL read-only sobre snapshots Parquet ZSTD verificados por SHA-256 ou conexão local opt-in em Discovery Calls.
          </p>
        </div>

        <div className="space-y-2">
          <TruthfulnessBadge mode={badgeMode} fallbackReason={fallbackReason} />
          <label className="flex items-center gap-2 text-xs text-text-secondary">
            <input
              type="checkbox"
              disabled={!liveEligible}
              checked={preferLiveLocal}
              onChange={(e) => {
                setPreferLiveLocal(e.target.checked);
                if (!e.target.checked) {
                  setBadgeMode("static");
                  setFallbackReason(undefined);
                }
              }}
              className="h-4 w-4 accent-cta-purple"
            />
            <span>
              {liveEligible
                ? "Modo Live Engine Local (127.0.0.1:8001..8005)"
                : "Modo Live Local disponível apenas em 127.0.0.1/localhost"}
            </span>
          </label>
        </div>
      </div>

      <div role="tablist" aria-label="Abas do Sandbox Analítico" className="flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {TABS.map((tab, idx) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`sandbox-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={activated && isSelected ? `sandbox-panel-${tab.id}` : undefined}
              tabIndex={isSelected ? 0 : -1}
              data-testid={`sandbox-tab-${tab.id}`}
              onClick={() => {
                setActivated(true);
                setActiveTab(tab.id);
              }}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                isSelected
                  ? "border-2 border-accent-violet bg-cta-purple text-white"
                  : "border border-[#8F7AA8] bg-void text-text-primary hover:bg-surface-elevated"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {!activated ? (
        <div className="rounded-xl border border-[#8F7AA8] bg-void p-6 text-center">
          <p className="text-sm text-text-secondary">
            Por eficiência FinOps e LCP rápido, o runtime DuckDB-Wasm local é carregado sob demanda apenas ao ativar o Sandbox.
          </p>
          <button
            type="button"
            data-testid="sandbox-activate-btn"
            onClick={() => setActivated(true)}
            className="mt-4 rounded-lg bg-cta-purple px-5 py-2.5 text-sm font-semibold text-white hover:bg-cta-purple-hover"
          >
            Iniciar Motor Analítico DuckDB-Wasm
          </button>
        </div>
      ) : (
        <div
          id={`sandbox-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`sandbox-tab-${activeTab}`}
        >
          {activeTab === "public_data" && <Tab1PublicData provider={provider} onModeUpdate={handleModeUpdate} />}
          {activeTab === "finops" && <Tab2FinOps provider={provider} onModeUpdate={handleModeUpdate} />}
          {activeTab === "dbt_dataops" && <Tab3DbtGovernance provider={provider} onModeUpdate={handleModeUpdate} />}
          {activeTab === "ops_sla" && <Tab4OpsSla provider={provider} onModeUpdate={handleModeUpdate} />}
          {activeTab === "semantic_bi" && <Tab5SemanticNL2SQL provider={provider} onModeUpdate={handleModeUpdate} />}
        </div>
      )}
    </section>
  );
}
