"use client";

import { useEffect, useState, type FormEvent } from "react";
import { OfflineFieldInspector } from "@/components/pwa/OfflineFieldInspector";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";
import { validateAndNormalizeSql } from "@/lib/security/sqlReadOnlyGuard";

interface Tab5SemanticNL2SQLProps {
  provider: PortalDataProvider;
  onModeUpdate: (mode: "static" | "live_local", reason?: string) => void;
}

interface SemanticRow {
  metric_name: string;
  metric_label: string;
  dax_preview: string;
  sample_nl_question: string;
  governed_sql_example: string;
}

export function Tab5SemanticNL2SQL({ provider, onModeUpdate }: Tab5SemanticNL2SQLProps) {
  const [rows, setRows] = useState<SemanticRow[]>([]);
  const [sqlInput, setSqlInput] = useState("SELECT metric_name, metric_label FROM semantic_nl2sql_catalog LIMIT 10");
  const [guardStatus, setGuardStatus] = useState<string>("Pronto para validação AST read-only.");
  const [offlineNote, setOfflineNote] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setOfflineNote("Catálogo DuckDB-Wasm pausado em modo offline; simulador Field Service IndexedDB ativo abaixo.");
        return;
      }
      try {
        const res = await provider.querySql(
          "semantic_bi",
          "SELECT metric_name, metric_label, dax_preview, sample_nl_question, governed_sql_example FROM semantic_nl2sql_catalog ORDER BY metric_name LIMIT 20"
        );
        if (!active) return;
        onModeUpdate(res.actualMode, res.fallbackReason);
        setRows(
          res.rows.map((r) => ({
            metric_name: String(r.metric_name ?? ""),
            metric_label: String(r.metric_label ?? ""),
            dax_preview: String(r.dax_preview ?? ""),
            sample_nl_question: String(r.sample_nl_question ?? ""),
            governed_sql_example: String(r.governed_sql_example ?? ""),
          }))
        );
      } catch {
        if (!active) return;
        setOfflineNote("Motor analítico offline; simulador Field Service IndexedDB permanece operável.");
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [provider, onModeUpdate]);

  function handleValidateSql(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const res = validateAndNormalizeSql(sqlInput);
    setGuardStatus(res.ok ? `APROVADO AST: ${res.sql}` : `BLOQUEADO FIREWALL AST: ${res.reason}`);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border-subtle bg-void p-4">
        <h3 className="text-sm font-bold text-accent-mint">Firewall NL2SQL AST (SELECT-Only &amp; LIMIT 500)</h3>
        <form onSubmit={handleValidateSql} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            aria-label="Consulta SQL para validação no Firewall AST"
            data-testid="nl2sql-input"
            value={sqlInput}
            onChange={(e) => setSqlInput(e.target.value)}
            className="flex-1 rounded-lg border border-[#8F7AA8] bg-surface px-3 py-2 font-mono text-xs text-text-primary"
          />
          <button
            type="submit"
            data-testid="nl2sql-validate-btn"
            className="rounded-lg bg-cta-purple px-4 py-2 text-xs font-semibold text-white hover:bg-cta-purple-hover"
          >
            Validar AST
          </button>
        </form>
        <p data-testid="nl2sql-result" className="mt-2 font-mono text-xs text-accent-violet">
          {guardStatus}
        </p>
      </div>

      {offlineNote ? (
        <p className="rounded-lg border border-[#8F7AA8] bg-void p-3 text-xs text-text-secondary">{offlineNote}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border-subtle">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Métricas semânticas certificadas e medidas DAX geradas</caption>
            <thead className="bg-void text-text-secondary">
              <tr>
                <th scope="col" className="px-3 py-2.5">Métrica</th>
                <th scope="col" className="px-3 py-2.5">Pergunta Executiva</th>
                <th scope="col" className="px-3 py-2.5">Preview DAX</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle bg-surface">
              {rows.slice(0, 5).map((row) => (
                <tr key={row.metric_name}>
                  <td className="px-3 py-2 font-mono text-accent-mint">{row.metric_label}</td>
                  <td className="px-3 py-2 text-text-primary">{row.sample_nl_question}</td>
                  <td className="px-3 py-2 font-mono text-accent-violet">{row.dax_preview}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OfflineFieldInspector />
    </div>
  );
}
