"use client";

import { useEffect, useState } from "react";
import type { PortalDataProvider } from "@/lib/providers/portalDataProvider";

interface Tab3DbtGovernanceProps {
  provider: PortalDataProvider;
  onModeUpdate: (mode: "static" | "live_local", reason?: string) => void;
}

interface AstRuleRow {
  rule_id: string;
  name: string;
  family: string;
  severity: string;
  remediation: string;
}

interface OdcsContractsDoc {
  odcs_standard: string;
  lineage_nodes: Array<{ id: string; layer: string; contract_enforced: boolean; sla_hours: number }>;
  sample_odcs_contract: {
    dataset: string;
    primaryKey: string[];
    piiColumnsBlocked: string[];
    freshnessSlaHours: number;
  };
}

export function Tab3DbtGovernance({ provider, onModeUpdate }: Tab3DbtGovernanceProps) {
  const [family, setFamily] = useState("ALL");
  const [rules, setRules] = useState<AstRuleRow[]>([]);
  const [contracts, setContracts] = useState<OdcsContractsDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const where = family === "ALL" ? "" : ` WHERE family = '${family}'`;
        const [rulesRes, contractsRes] = await Promise.all([
          provider.querySql(
            "dbt_dataops",
            `SELECT rule_id, name, family, severity, remediation FROM dbt_ast_lineage${where} ORDER BY rule_id LIMIT 50`
          ),
          provider.loadJsonArtifact<OdcsContractsDoc>("dbt_dataops", "dbt_odcs_contracts.json"),
        ]);
        if (!active) return;
        onModeUpdate(rulesRes.actualMode, rulesRes.fallbackReason);
        setRules(
          rulesRes.rows.map((r) => ({
            rule_id: String(r.rule_id ?? ""),
            name: String(r.name ?? ""),
            family: String(r.family ?? ""),
            severity: String(r.severity ?? ""),
            remediation: String(r.remediation ?? ""),
          }))
        );
        setContracts(contractsRes.data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Erro ao consultar auditor SQL AST.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [provider, family, onModeUpdate]);

  return (
    <div className="space-y-5">
      {contracts && (
        <div className="rounded-xl border border-border-subtle bg-void p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-accent-mint">
              Linhagem Medallion &amp; Contrato {contracts.odcs_standard} ({contracts.sample_odcs_contract.dataset})
            </h3>
            <span className="font-mono text-xs text-accent-violet">
              PK: {contracts.sample_odcs_contract.primaryKey.join(", ")} • SLA: {contracts.sample_odcs_contract.freshnessSlaHours}h
            </span>
          </div>
          <ol className="mt-3 grid gap-2 sm:grid-cols-3">
            {(["bronze", "silver", "gold"] as const).map((layer) => {
              const nodes = contracts.lineage_nodes.filter((n) => n.layer === layer);
              return (
                <li key={layer} className="rounded-lg border border-[#8F7AA8] bg-surface p-3 text-xs">
                  <span className="font-mono font-bold uppercase text-accent-mint">{layer}</span>
                  <ul className="mt-1 space-y-1 text-text-secondary">
                    {nodes.map((node) => (
                      <li key={node.id} className="font-mono">{node.id}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-text-primary" data-testid="tab3-rules-count">
          Regras SQL AST carregadas: {rules.length}
        </p>
        <select
          aria-label="Filtrar família de regras SQL AST"
          value={family}
          onChange={(e) => setFamily(e.target.value)}
          className="rounded-lg border border-[#8F7AA8] bg-void px-3 py-1.5 text-xs text-text-primary"
        >
          <option value="ALL">Todas as famílias (25 regras)</option>
          <option value="PERFORMANCE_FINOPS">PERFORMANCE_FINOPS</option>
          <option value="MODELING_MEDALLION">MODELING_MEDALLION</option>
          <option value="QUALITY_CONTRACTS">QUALITY_CONTRACTS</option>
          <option value="LGPD_PII_SECURITY">LGPD_PII_SECURITY</option>
        </select>
      </div>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {loading && <p className="font-mono text-xs text-accent-mint">Carregando regras SQL AST e contratos ODCS v3.1...</p>}

      <div className="overflow-x-auto rounded-xl border border-border-subtle">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Regras determinísticas de auditoria SQL AST (dbt-dataops-governance-engine)</caption>
          <thead className="bg-void text-text-secondary">
            <tr>
              <th scope="col" className="px-3 py-2.5">Regra</th>
              <th scope="col" className="px-3 py-2.5">Família</th>
              <th scope="col" className="px-3 py-2.5">Severidade</th>
              <th scope="col" className="px-3 py-2.5">Descrição</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle bg-surface">
            {rules.map((rule) => (
              <tr key={rule.rule_id}>
                <td className="px-3 py-2 font-mono text-accent-mint">{rule.rule_id}</td>
                <td className="px-3 py-2 font-mono text-accent-violet">{rule.family}</td>
                <td className="px-3 py-2 font-mono text-text-primary">{rule.severity}</td>
                <td className="px-3 py-2 text-text-secondary">{rule.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
